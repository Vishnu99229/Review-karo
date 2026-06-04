"use server";

import { redirect } from "next/navigation";

import { requireOnboardedBusiness } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { insertFeedbackRequest } from "@/lib/feedback/queries";
import { generateToken } from "@/lib/feedback/tokens";
import { getUserMessage } from "@/lib/errors";
import { routes } from "@/lib/constants/routes";

export async function createFeedbackRequest(formData: FormData) {
  const { business } = await requireOnboardedBusiness();
  const supabase = createSupabaseServerClient();
  const label = String(formData.get("label") ?? "").trim() || null;

  let redirectPath: string = routes.requests;

  try {
    await insertFeedbackRequest(supabase, {
      businessId: business.id,
      token: generateToken(),
      label,
    });
  } catch (err) {
    const message = encodeURIComponent(
      getUserMessage(err, "We could not create the feedback link. Try again."),
    );
    redirectPath = `${routes.requests}?message=${message}`;
  }

  redirect(redirectPath);
}
