import { TrendingUp, TrendingDown, Minus } from "lucide-react";

import { cn } from "@/lib/utils";
import { appCopy } from "@/lib/constants/copy";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardStats } from "@/lib/dashboard/queries";

type Props = { stats: DashboardStats };

function trend(current: number | null, prev: number | null) {
  if (current === null || prev === null) return "flat" as const;
  if (current > prev + 0.05) return "up" as const;
  if (current < prev - 0.05) return "down" as const;
  return "flat" as const;
}

function TrendBadge({
  current,
  prev,
  unit = "",
}: {
  current: number | null;
  prev: number | null;
  unit?: string;
}) {
  const dir = trend(current, prev);
  if (dir === "flat" || current === null || prev === null) {
    return (
      <span className="flex items-center gap-1 text-xs text-slate-400">
        <Minus className="h-3 w-3" />
        {appCopy.dashboard.vsPrev}
      </span>
    );
  }
  const delta = Math.abs(current - prev);
  const formatted = Number.isInteger(delta) ? delta : delta.toFixed(1);
  return (
    <span
      className={cn(
        "flex items-center gap-1 text-xs font-medium",
        dir === "up" ? "text-green-600" : "text-red-500",
      )}
    >
      {dir === "up" ? (
        <TrendingUp className="h-3 w-3" />
      ) : (
        <TrendingDown className="h-3 w-3" />
      )}
      {dir === "up" ? "+" : "-"}{formatted}{unit} {appCopy.dashboard.vsPrev}
    </span>
  );
}

export function StatCards({ stats }: Props) {
  const {
    avgRating,
    prevAvgRating,
    totalResponses,
    prevTotalResponses,
    ctaClicked,
  } = stats;

  return (
    <div className="space-y-3">
      {/* Average rating — full width, primary metric */}
      <Card>
        <CardHeader className="pb-1">
          <CardTitle className="text-sm font-medium text-slate-500">
            {appCopy.dashboard.avgRatingLabel}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-5xl font-bold tracking-tight text-slate-900">
            {avgRating !== null ? avgRating.toFixed(1) : "—"}
            <span className="ml-1 text-2xl font-normal text-slate-400">/ 5</span>
          </p>
          <div className="mt-2">
            <TrendBadge current={avgRating} prev={prevAvgRating} />
          </div>
          <p className="mt-2 text-xs text-slate-400">
            {appCopy.dashboard.avgRatingHint}
          </p>
        </CardContent>
      </Card>

      {/* Two secondary stats — 2-column grid on mobile */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-xs font-medium text-slate-500">
              {appCopy.dashboard.feedbackCollected}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-900">{totalResponses}</p>
            <TrendBadge current={totalResponses} prev={prevTotalResponses} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-1">
            <CardTitle className="text-xs font-medium text-slate-500">
              {appCopy.dashboard.sentToReview}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-900">{ctaClicked}</p>
            <p className="text-xs text-slate-400">
              {appCopy.dashboard.sentToReviewHint}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
