import { AppError } from "@/lib/errors";
import type { Database } from "@/lib/db/types";
import type { SupabaseClient } from "@supabase/supabase-js";

type Supabase = SupabaseClient<Database>;

export async function getProfileByUserId(supabase: Supabase, userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    console.error("Failed to load profile", { userId, error });
    throw new AppError("Profile query failed", "We could not load your profile.");
  }

  return data;
}

export async function upsertProfile(
  supabase: Supabase,
  input: { id: string; email: string; fullName?: string | null },
) {
  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: input.id,
        email: input.email,
        full_name: input.fullName ?? null,
      },
      { onConflict: "id" },
    )
    .select("*")
    .single();

  if (error) {
    console.error("Failed to upsert profile", { userId: input.id, error });
    throw new AppError("Profile upsert failed", "We could not save your profile.");
  }

  return data;
}
