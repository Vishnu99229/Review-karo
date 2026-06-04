import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/lib/db/types";
import { AppError } from "@/lib/errors";
import { getPeriodStart, getPrevRange, getMondayKey, type Period } from "./period";

type Supabase = SupabaseClient<Database>;

export type ResponseRow = Database["public"]["Tables"]["feedback_responses"]["Row"];

export type RatingBucket = { star: number; count: number; pct: number };

export type DashboardStats = {
  avgRating: number | null;
  prevAvgRating: number | null;
  totalResponses: number;
  prevTotalResponses: number;
  ctaClicked: number;
  lowRatingCount: number;
  distribution: RatingBucket[];
  recentLowRatings: ResponseRow[];
};

export type WeekBucket = {
  weekStart: string;
  count: number;
  avgRating: number | null;
};

// ─── Private helpers ─────────────────────────────────────────────────────────

async function fetchResponses(
  supabase: Supabase,
  businessId: string,
  since: string | null,
  until?: string | null,
): Promise<ResponseRow[]> {
  let q = supabase
    .from("feedback_responses")
    .select("*")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });

  if (since) q = q.gte("created_at", since);
  if (until) q = q.lt("created_at", until);

  const { data, error } = await q;
  if (error) {
    console.error("Failed to fetch feedback_responses", { error });
    throw new AppError("Query failed", "We could not load your feedback data.");
  }
  return data ?? [];
}

function aggregate(rows: ResponseRow[]) {
  const total = rows.length;
  const avgRating =
    total > 0 ? rows.reduce((s, r) => s + r.rating, 0) / total : null;
  const ctaClicked = rows.filter((r) => r.cta_clicked).length;
  const lowRatingCount = rows.filter((r) => r.rating <= 3).length;
  const distribution: RatingBucket[] = [5, 4, 3, 2, 1].map((star) => {
    const count = rows.filter((r) => r.rating === star).length;
    return { star, count, pct: total > 0 ? Math.round((count / total) * 100) : 0 };
  });
  return { total, avgRating, ctaClicked, lowRatingCount, distribution };
}

// ─── Public API ───────────────────────────────────────────────────────────────

export async function getDashboardStats(
  supabase: Supabase,
  businessId: string,
  period: Period,
): Promise<DashboardStats> {
  const since = getPeriodStart(period);
  const prevRange = getPrevRange(period);

  const [current, previous] = await Promise.all([
    fetchResponses(supabase, businessId, since),
    prevRange
      ? fetchResponses(supabase, businessId, prevRange.start, prevRange.end)
      : Promise.resolve([] as ResponseRow[]),
  ]);

  const cur = aggregate(current);
  const prev = aggregate(previous);

  return {
    avgRating: cur.avgRating,
    prevAvgRating: prev.avgRating,
    totalResponses: cur.total,
    prevTotalResponses: prev.total,
    ctaClicked: cur.ctaClicked,
    lowRatingCount: cur.lowRatingCount,
    distribution: cur.distribution,
    recentLowRatings: current.filter((r) => r.rating <= 3).slice(0, 3),
  };
}

// Fetches all responses for a period (used by Reviews page for list + distribution).
export async function getPeriodResponses(
  supabase: Supabase,
  businessId: string,
  period: Period,
): Promise<ResponseRow[]> {
  return fetchResponses(supabase, businessId, getPeriodStart(period));
}

// All responses sorted low-rating first (used by Feedback worklist).
export async function getAllResponsesSorted(
  supabase: Supabase,
  businessId: string,
): Promise<ResponseRow[]> {
  const { data, error } = await supabase
    .from("feedback_responses")
    .select("*")
    .eq("business_id", businessId)
    .order("rating", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch sorted feedback_responses", { error });
    throw new AppError("Query failed", "We could not load your feedback.");
  }
  return data ?? [];
}

// Last 8 full calendar weeks of response data for trend bars.
export async function getWeeklyTrend(
  supabase: Supabase,
  businessId: string,
): Promise<WeekBucket[]> {
  const since = new Date(Date.now() - 56 * 86_400_000).toISOString();
  const rows = await fetchResponses(supabase, businessId, since);

  const map: Record<string, { count: number; total: number }> = {};
  for (const r of rows) {
    const key = getMondayKey(new Date(r.created_at));
    if (!map[key]) map[key] = { count: 0, total: 0 };
    map[key].count++;
    map[key].total += r.rating;
  }

  const buckets: WeekBucket[] = [];
  const today = new Date();
  for (let i = 7; i >= 0; i--) {
    const key = getMondayKey(new Date(today.getTime() - i * 7 * 86_400_000));
    const b = map[key];
    buckets.push({
      weekStart: key,
      count: b?.count ?? 0,
      avgRating: b && b.count > 0 ? b.total / b.count : null,
    });
  }
  return buckets;
}
