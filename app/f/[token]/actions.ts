"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export type SubmitResult =
  | { ok: true; reviewUrl: string | null; responseId: string | null }
  | { ok: false; error: string };

export async function submitFeedback(
  token: string,
  rating: number,
  comment: string,
): Promise<SubmitResult> {
  const supabase = createSupabaseServerClient();

  const { data, error } = await supabase.rpc("submit_feedback", {
    p_token: token,
    p_rating: rating,
    p_comment: comment.trim() || null,
  });

  if (error) {
    console.error("RPC submit_feedback error", { error });
    return { ok: false, error: "submission_failed" };
  }

  if (!data.ok) {
    return { ok: false, error: data.error ?? "unknown_error" };
  }

  return { ok: true, reviewUrl: data.review_url, responseId: data.response_id };
}
