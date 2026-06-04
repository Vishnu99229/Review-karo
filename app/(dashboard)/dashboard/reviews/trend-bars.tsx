import { appCopy } from "@/lib/constants/copy";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { WeekBucket } from "@/lib/dashboard/queries";

type Props = { buckets: WeekBucket[] };

function shortDate(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export function TrendBars({ buckets }: Props) {
  const maxCount = Math.max(...buckets.map((b) => b.count), 1);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{appCopy.reviewsDash.trendTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex h-20 items-end gap-1" aria-label="Weekly trend bars">
          {buckets.map((b) => (
            <div
              key={b.weekStart}
              className="flex flex-1 flex-col items-center gap-0.5"
              title={`${shortDate(b.weekStart)}: ${b.count} response${b.count !== 1 ? "s" : ""}`}
            >
              <div
                className="w-full rounded-t bg-indigo-500 transition-all"
                style={{
                  height: `${(b.count / maxCount) * 100}%`,
                  minHeight: b.count > 0 ? "4px" : "0",
                }}
              />
            </div>
          ))}
        </div>

        {/* Week labels — show first and last only to avoid crowding on mobile */}
        <div className="mt-1 flex justify-between text-xs text-slate-400">
          <span>{shortDate(buckets[0].weekStart)}</span>
          <span>{shortDate(buckets[buckets.length - 1].weekStart)}</span>
        </div>
      </CardContent>
    </Card>
  );
}
