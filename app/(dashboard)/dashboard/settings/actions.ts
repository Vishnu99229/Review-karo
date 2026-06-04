"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { requireOnboardedBusiness } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getUserMessage, AppError } from "@/lib/errors";
import { routes } from "@/lib/constants/routes";

const settingsSchema = z.object({
  reviewUrl: z.union([z.string().url(), z.literal("")]),
});

export async function saveSettings(formData: FormData) {
  const { business } = await requireOnboardedBusiness();
  const supabase = createSupabaseServerClient();

  let redirectPath = `${routes.settings}?saved=1`;

  try {
    const parsed = settingsSchema.parse({
      reviewUrl: String(formData.get("reviewUrl") ?? "").trim(),
    });

    const { error } = await supabase
      .from("businesses")
      .update({ review_url: parsed.reviewUrl || null })
      .eq("id", business.id);

    if (error) {
      console.error("Failed to save settings", { error });
      throw new AppError("Settings update failed", "We could not save your settings.");
    }
  } catch (err) {
    const message = encodeURIComponent(
      getUserMessage(err, "We could not save your settings. Check the URL and try again."),
    );
    redirectPath = `${routes.settings}?message=${message}`;
  }

  redirect(redirectPath);
}
