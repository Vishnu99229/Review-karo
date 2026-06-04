"use client";

import { useState, useTransition } from "react";
import { Star } from "lucide-react";

import { cn } from "@/lib/utils";
import { appCopy } from "@/lib/constants/copy";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ThankYou } from "./thank-you";
import { submitFeedback } from "./actions";

type FeedbackFormProps = {
  token: string;
  businessName: string;
};

export function FeedbackForm({ token, businessName }: FeedbackFormProps) {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [reviewUrl, setReviewUrl] = useState<string | null>(null);
  const [responseId, setResponseId] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (submitted) {
    return <ThankYou reviewUrl={reviewUrl} responseId={responseId} />;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0 || isPending) return;

    setError(null);
    startTransition(async () => {
      const result = await submitFeedback(token, rating, comment);
      if (result.ok) {
        setReviewUrl(result.reviewUrl);
        setResponseId(result.responseId);
        setSubmitted(true);
      } else {
        setError("Something went wrong. Please try again.");
      }
    });
  }

  const activeStars = hovered || rating;

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <p className="mb-1 text-sm text-slate-500">{businessName}</p>
        <h1 className="text-2xl font-semibold text-slate-900">
          {appCopy.feedback.pageTitle}
        </h1>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-700">
          {appCopy.feedback.ratingLabel}
        </legend>
        <div className="flex gap-1" role="group" aria-label="Star rating">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              aria-label={`${star} star${star !== 1 ? "s" : ""}`}
              aria-pressed={rating === star}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <Star
                className={cn(
                  "h-10 w-10 transition-colors",
                  star <= activeStars
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-200",
                )}
              />
            </button>
          ))}
        </div>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="comment">{appCopy.feedback.commentLabel}</Label>
        <Textarea
          id="comment"
          name="comment"
          placeholder={appCopy.feedback.commentPlaceholder}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
        />
      </div>

      {error ? (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <Button
        type="submit"
        className="w-full"
        disabled={rating === 0 || isPending}
      >
        {isPending ? appCopy.feedback.submitting : appCopy.feedback.submitButton}
      </Button>
    </form>
  );
}
