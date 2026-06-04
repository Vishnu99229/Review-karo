import Link from "next/link";

import { appCopy } from "@/lib/constants/copy";
import { routes } from "@/lib/constants/routes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ResponseRow } from "@/lib/dashboard/queries";

type Props = {
  lowCount: number;
  recentLow: ResponseRow[];
};

function StarRow({ rating }: { rating: number }) {
  return (
    <span className="text-amber-500">
      {"★".repeat(rating)}
      <span className="text-slate-200">{"★".repeat(5 - rating)}</span>
    </span>
  );
}

export function CatchProblemsEarly({ lowCount, recentLow }: Props) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base">
            {appCopy.dashboard.catchEarlyTitle}
          </CardTitle>
          {lowCount > 0 ? (
            <span className="shrink-0 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
              {lowCount}
            </span>
          ) : null}
        </div>
      </CardHeader>
      <CardContent>
        {recentLow.length === 0 ? (
          <p className="text-sm text-slate-400">{appCopy.dashboard.catchEarlyEmpty}</p>
        ) : (
          <div className="divide-y">
            {recentLow.map((r) => (
              <div key={r.id} className="flex items-start gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <StarRow rating={r.rating} />
                  {r.comment ? (
                    <p className="mt-0.5 line-clamp-2 text-sm text-slate-700">
                      {r.comment}
                    </p>
                  ) : (
                    <p className="mt-0.5 text-sm italic text-slate-400">No comment</p>
                  )}
                  <p className="mt-1 text-xs text-slate-400">
                    {new Date(r.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {lowCount > 0 ? (
          <Link
            href={routes.feedback}
            className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-slate-900 px-4 text-sm font-medium text-white transition hover:bg-slate-700"
          >
            {appCopy.dashboard.followUpLink}
          </Link>
        ) : null}
      </CardContent>
    </Card>
  );
}
