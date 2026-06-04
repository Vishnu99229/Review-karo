import { redirect } from "next/navigation";

import { getBusinessByOwnerUserId } from "@/lib/db/queries/businesses";
import { routes } from "@/lib/constants/routes";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function requireUser() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    console.error("Failed to require user", { error });
    redirect(routes.login);
  }

  if (!user) {
    redirect(routes.login);
  }

  return { user, supabase };
}

export async function requireOnboardedBusiness() {
  const { user, supabase } = await requireUser();
  const business = await getBusinessByOwnerUserId(supabase, user.id);

  if (!business) {
    redirect(routes.onboarding);
  }

  return { user, business, supabase };
}

export async function redirectOnboardedUsers() {
  const { user, supabase } = await requireUser();
  const business = await getBusinessByOwnerUserId(supabase, user.id);

  if (business) {
    redirect(routes.dashboard);
  }

  return { user, supabase };
}
