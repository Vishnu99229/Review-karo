"use server";

import { requireOnboardedBusiness } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AppError } from "@/lib/errors";

export async function toggleFollowUp(
  responseId: string,
  resolve: boolean,
): Promise<void> {
  const { business } = await requireOnboardedBusiness();
  const supabase = createSupabaseServerClient();

  const { error } = await supabase
    .from("feedback_responses")
    .update({ resolved_at: resolve ? new Date().toISOString() : null })
    .eq("id", responseId)
    .eq("business_id", business.id); // belt-and-suspenders on top of RLS

  if (error) {
    console.error("toggleFollowUp failed", { responseId, error });
    throw new AppError("Update failed", "Could not update the follow-up status.");
  }
}
