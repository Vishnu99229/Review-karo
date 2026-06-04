"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

// Fire-and-forget CTA tracking — called from the public ThankYou page (no auth session).
// The mark_cta_clicked RPC is granted to anon, so it works without an auth cookie.
export async function markCtaClicked(responseId: string): Promise<void> {
  const supabase = createSupabaseServerClient();
  const { error } = await supabase.rpc("mark_cta_clicked", {
    p_response_id: responseId,
  });
  if (error) {
    // Non-critical analytic — log and swallow; never throw to the caller.
    console.error("mark_cta_clicked failed", { responseId, error });
  }
}
