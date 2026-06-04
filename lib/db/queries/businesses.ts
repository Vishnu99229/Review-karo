import { AppError } from "@/lib/errors";
import type { BusinessIndustry, Database, ReviewPlatform } from "@/lib/db/types";
import type { SupabaseClient } from "@supabase/supabase-js";

type Supabase = SupabaseClient<Database>;

export type BusinessOnboardingInput = {
  ownerUserId: string;
  name: string;
  industry: BusinessIndustry;
  city: string;
  ownerPhoneE164: string;
  primaryReviewPlatform: ReviewPlatform;
  reviewUrl?: string | null;
};

export async function getBusinessByOwnerUserId(
  supabase: Supabase,
  ownerUserId: string,
) {
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .eq("owner_user_id", ownerUserId)
    .maybeSingle();

  if (error) {
    console.error("Failed to load business", { ownerUserId, error });
    throw new AppError("Business query failed", "We could not load your business.");
  }

  return data;
}

export async function upsertBusiness(
  supabase: Supabase,
  input: BusinessOnboardingInput,
) {
  const { data, error } = await supabase
    .from("businesses")
    .upsert(
      {
        owner_user_id: input.ownerUserId,
        name: input.name,
        industry: input.industry,
        city: input.city,
        owner_phone_e164: input.ownerPhoneE164,
        primary_review_platform: input.primaryReviewPlatform,
        review_url: input.reviewUrl ?? null,
      },
      { onConflict: "owner_user_id" },
    )
    .select("*")
    .single();

  if (error) {
    console.error("Failed to upsert business", {
      ownerUserId: input.ownerUserId,
      error,
    });
    throw new AppError("Business upsert failed", "We could not save your business.");
  }

  return data;
}
