"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { upsertBusiness } from "@/lib/db/queries/businesses";
import { upsertProfile } from "@/lib/db/queries/profiles";
import { AppError, getUserMessage } from "@/lib/errors";
import { normalizePhoneToE164 } from "@/lib/phone/normalize";
import { routes } from "@/lib/constants/routes";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const onboardingSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  industry: z.enum(["clinic", "gym", "restaurant", "salon", "real_estate", "retail", "other"]),
  city: z.string().trim().min(2).max(80),
  ownerPhone: z.string().trim().min(8).max(20),
  primaryReviewPlatform: z.enum(["google", "practo", "magicbricks", "justdial", "zomato"]),
  reviewUrl: z.union([z.string().url(), z.literal("")]),
});

export async function saveOnboarding(formData: FormData) {
  const supabase = createSupabaseServerClient();
  let redirectPath: string = routes.dashboard;

  try {
    const parsed = onboardingSchema.parse({
      businessName: formData.get("businessName"),
      industry: formData.get("industry"),
      city: formData.get("city"),
      ownerPhone: formData.get("ownerPhone"),
      primaryReviewPlatform: formData.get("primaryReviewPlatform"),
      reviewUrl: String(formData.get("reviewUrl") ?? "").trim(),
    });

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      console.error("Onboarding attempted without a valid user", { error });
      redirectPath = routes.login;
    } else if (!user.email) {
      throw new AppError("User email missing", "Your account is missing an email address.");
    } else {
      await upsertProfile(supabase, { id: user.id, email: user.email });
      await upsertBusiness(supabase, {
        ownerUserId: user.id,
        name: parsed.businessName,
        industry: parsed.industry,
        city: parsed.city,
        ownerPhoneE164: normalizePhoneToE164(parsed.ownerPhone),
        primaryReviewPlatform: parsed.primaryReviewPlatform,
        reviewUrl: parsed.reviewUrl || null,
      });
    }
  } catch (error) {
    console.error("Failed to save onboarding", { error });
    const message = encodeURIComponent(
      getUserMessage(error, "We could not save your business details."),
    );
    redirectPath = `${routes.onboarding}?message=${message}`;
  }

  redirect(redirectPath);
}
