"use client";

import { useState, useMemo } from "react";

import { cn } from "@/lib/utils";
import { appCopy } from "@/lib/constants/copy";
import { Input } from "@/components/ui/input";
import type { ResponseRow } from "@/lib/dashboard/queries";
import { FollowupToggle } from "./followup-toggle";

type RatingFilter = "all" | "low" | "mid" | "high";

type Props = { initialResponses: ResponseRow[] };

const FILTERS: { label: string; value: RatingFilter }[] = [
  { label: appCopy.feedbackDash.filterAll, value: "all" },
  { label: appCopy.feedbackDash.filterLow, value: "low" },
  { label: appCopy.feedbackDash.filterMid, value: "mid" },
  { label: appCopy.feedbackDash.filterHigh, value: "high" },
];

function matchesRating(rating: number, filter: RatingFilter) {
  if (filter === "all") return true;
  if (filter === "low") return rating <= 2;
  if (filter === "mid") return rating === 3;
  return rating >= 4;
}

export function FeedbackList({ initialResponses }: Props) {
  const [responses, setResponses] = useState<ResponseRow[]>(initialResponses);
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const [search, setSearch] = useState("");

  function handleOptimisticChange(id: string, resolve: boolean) {
    setResponses((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, resolved_at: resolve ? new Date().toISOString() : null }
          : r,
      ),
    );
  }

  function handleRollback(id: string, prevResolved: boolean) {
    setResponses((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, resolved_at: prevResolved ? r.resolved_at : null }
          : r,
      ),
    );
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return responses.filter(
      (r) =>
        matchesRating(r.rating, ratingFilter) &&
        (q === "" || (r.comment ?? "").toLowerCase().includes(q)),
    );
  }, [responses, ratingFilter, search]);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setRatingFilter(f.value)}
            className={cn(
              "min-h-[44px] rounded-md px-3 text-sm font-medium transition",
              ratingFilter === f.value
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Search */}
      <Input
        placeholder={appCopy.feedbackDash.searchPlaceholder}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-sm"
      />

      {/* List */}
      {filtered.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-400">
          {appCopy.feedbackDash.noResults}
        </p>
      ) : (
        <div className="divide-y rounded-lg border bg-white">
          {filtered.map((r) => (
            <div key={r.id} className="flex items-start gap-3 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-amber-500">
                    {"★".repeat(r.rating)}
                    <span className="text-slate-200">{"★".repeat(5 - r.rating)}</span>
                  </span>
                  {r.resolved_at ? (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                      {appCopy.feedbackDash.resolvedBadge}
                    </span>
                  ) : null}
                </div>

                {r.comment ? (
                  <p className="mt-1 text-sm text-slate-700 [word-break:break-word]">
                    {r.comment}
                  </p>
                ) : (
                  <p className="mt-1 text-sm italic text-slate-400">No comment</p>
                )}

                <p className="mt-1 text-xs text-slate-400">
                  {new Date(r.created_at).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>

              <FollowupToggle
                responseId={r.id}
                resolved={Boolean(r.resolved_at)}
                onOptimisticChange={handleOptimisticChange}
                onRollback={handleRollback}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
