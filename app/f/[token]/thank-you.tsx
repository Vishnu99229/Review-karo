"use client";

import { appCopy } from "@/lib/constants/copy";
import { markCtaClicked } from "./cta-actions";

type ThankYouProps = {
  reviewUrl: string | null;
  responseId: string | null;
};

// Shown to every customer after submission — no rating-based branching.
// reviewUrl is the business's configured URL, not derived from the customer's rating.
export function ThankYou({ reviewUrl, responseId }: ThankYouProps) {
  function handleReviewClick() {
    // Fire-and-forget analytic before navigating away.
    if (responseId) markCtaClicked(responseId).catch(() => {});
    if (reviewUrl) window.open(reviewUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex flex-col items-center gap-6 py-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
        <svg
          className="h-8 w-8 text-green-600"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-900">
          {appCopy.feedback.thankYouTitle}
        </h2>
        <p className="text-slate-600">{appCopy.feedback.thankYouBody}</p>
      </div>

      {reviewUrl ? (
        <button
          onClick={handleReviewClick}
          className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-slate-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
        >
          {appCopy.feedback.reviewCtaButton}
        </button>
      ) : null}
    </div>
  );
}
