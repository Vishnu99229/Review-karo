import { appCopy } from "@/lib/constants/copy";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { RatingBucket } from "@/lib/dashboard/queries";

type Props = { distribution: RatingBucket[] };

export function RatingsBreakdown({ distribution }: Props) {
  return (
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
  );
}
