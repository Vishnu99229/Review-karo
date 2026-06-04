import type { SupabaseClient } from "@supabase/supabase-js";

import { AppError } from "@/lib/errors";
import type { Database } from "@/lib/db/types";

type Supabase = SupabaseClient<Database>;

export type FeedbackRequestRow =
  Database["public"]["Tables"]["feedback_requests"]["Row"];

export type FeedbackResponseRow =
  Database["public"]["Tables"]["feedback_responses"]["Row"];

export async function getFeedbackRequestsByBusinessId(
  supabase: Supabase,
  businessId: string,
): Promise<FeedbackRequestRow[]> {
  const { data, error } = await supabase
    .from("feedback_requests")
    .select("*")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load feedback requests", { businessId, error });
    throw new AppError("Requests query failed", "We could not load your feedback requests.");
  }

  return data ?? [];
}

export async function getFeedbackResponsesByBusinessId(
  supabase: Supabase,
  businessId: string,
): Promise<FeedbackResponseRow[]> {
  const { data, error } = await supabase
    .from("feedback_responses")
    .select("*")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load feedback responses", { businessId, error });
    throw new AppError("Responses query failed", "We could not load your reviews.");
  }

  return data ?? [];
}

export async function insertFeedbackRequest(
  supabase: Supabase,
  input: { businessId: string; token: string; label: string | null },
): Promise<FeedbackRequestRow> {
  const { data, error } = await supabase
    .from("feedback_requests")
    .insert({
      business_id: input.businessId,
      token: input.token,
      label: input.label,
    })
    .select("*")
    .single();

  if (error) {
    console.error("Failed to insert feedback request", { input, error });
    throw new AppError("Request insert failed", "We could not create the feedback link.");
  }

  return data;
}
