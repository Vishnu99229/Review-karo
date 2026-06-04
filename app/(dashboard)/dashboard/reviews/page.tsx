import { requireOnboardedBusiness } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPeriodResponses, getWeeklyTrend } from "@/lib/dashboard/queries";
import { parsePeriod } from "@/lib/dashboard/period";
import { appCopy } from "@/lib/constants/copy";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PeriodToggle } from "@/components/dashboard/period-toggle";
import { EmptyFeedback } from "@/components/dashboard/empty-feedback";
import { TrendBars } from "./trend-bars";

type Props = { searchParams: { period?: string } };

export default async function ReviewsPage({ searchParams }: Props) {
  const { business } = await requireOnboardedBusiness();
  const supabase = createSupabaseServerClient();
  const period = parsePeriod(searchParams.period);

  const [responses, trend] = await Promise.all([
    getPeriodResponses(supabase, business.id, period),
    getWeeklyTrend(supabase, business.id),
  ]);

  const total = responses.length;
  const average =
    total > 0
      ? (responses.reduce((s, r) => s + r.rating, 0) / total).toFixed(1)
      : null;

  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const count = responses.filter((r) => r.rating === star).length;
    return { star, count, pct: total > 0 ? Math.round((count / total) * 100) : 0 };
  });

  return (
    <div className="space-y-4">
      <PeriodToggle current={period} basePath="/dashboard/reviews" />

      {total === 0 ? (
        <EmptyFeedback
          title={appCopy.reviewsDash.noData}
          hint={appCopy.reviewsDash.noDataHint}
          actionLabel={appCopy.dashboard.qrNudgeAction}
        />
      ) : (
        <>
          {/* Summary stats */}
          <div className="grid grid-cols-2 gap-3">
            <Card>
              <CardHeader className="pb-1">
                <CardTitle className="text-xs font-medium text-slate-500">
                  {appCopy.dashboard.feedbackCollected}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-slate-900">{total}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-1">
                <CardTitle className="text-xs font-medium text-slate-500">
                  {appCopy.dashboard.avgRatingLabel}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-slate-900">
                  {average ?? "—"}
                  {average ? (
                    <span className="ml-1 text-base font-normal text-slate-400">/ 5</span>
                  ) : null}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Trend bars — always last 8 weeks regardless of period filter */}
          <TrendBars buckets={trend} />

          {/* Distribution */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{appCopy.dashboard.ratingsBreakdown}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {distribution.map(({ star, count, pct }) => (
                <div key={star} className="flex items-center gap-3 text-sm">
                  <span className="w-7 shrink-0 text-right text-slate-600">{star}★</span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-7 shrink-0 text-right text-slate-500">{count}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recent responses */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Recent responses</CardTitle>
            </CardHeader>
            <CardContent className="divide-y">
              {responses.slice(0, 20).map((r) => (
                <div key={r.id} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-amber-500">
                      {"★".repeat(r.rating)}
                      <span className="text-slate-200">{"★".repeat(5 - r.rating)}</span>
                    </span>
                    <div className="flex shrink-0 items-center gap-2 text-xs text-slate-400">
                      {r.cta_clicked ? (
                        <span className="rounded-full bg-green-100 px-2 py-0.5 text-green-700">
                          {appCopy.reviewsDash.ctaClickedLabel}
                        </span>
                      ) : null}
                      <span>
                        {new Date(r.created_at).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                  {r.comment ? (
                    <p className="mt-1 text-sm text-slate-600">{r.comment}</p>
                  ) : null}
                </div>
              ))}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
