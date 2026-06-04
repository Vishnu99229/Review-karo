"use client";

import { useMutation } from "@tanstack/react-query";
import { Check, RotateCcw } from "lucide-react";

import { cn } from "@/lib/utils";
import { appCopy } from "@/lib/constants/copy";
import { toggleFollowUp } from "./actions";

type Props = {
  responseId: string;
  resolved: boolean;
  onOptimisticChange: (id: string, resolve: boolean) => void;
  onRollback: (id: string, prevResolved: boolean) => void;
};

export function FollowupToggle({
  responseId,
  resolved,
  onOptimisticChange,
  onRollback,
}: Props) {
  const { mutate, isPending } = useMutation({
    mutationFn: ({ id, resolve }: { id: string; resolve: boolean }) =>
      toggleFollowUp(id, resolve),
    onMutate: ({ id, resolve }) => {
      const prev = resolved;
      onOptimisticChange(id, resolve);
      return { prev };
    },
    onError: (_err, { id }, context) => {
      if (context) onRollback(id, context.prev);
    },
  });

  return (
    <button
      onClick={() => mutate({ id: responseId, resolve: !resolved })}
      disabled={isPending}
      className={cn(
        "inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-md px-3 text-sm font-medium transition",
        resolved
          ? "bg-green-50 text-green-700 hover:bg-green-100"
          : "bg-slate-100 text-slate-600 hover:bg-slate-200",
        isPending && "opacity-60 cursor-not-allowed",
      )}
      aria-label={resolved ? appCopy.feedbackDash.markUnresolved : appCopy.feedbackDash.markResolved}
    >
      {resolved ? (
        <>
          <Check className="h-4 w-4" />
          <span className="hidden sm:inline">{appCopy.feedbackDash.resolvedBadge}</span>
        </>
      ) : (
        <>
          <RotateCcw className="h-4 w-4" />
          <span className="hidden sm:inline">{appCopy.feedbackDash.markResolved}</span>
        </>
      )}
    </button>
  );
}
