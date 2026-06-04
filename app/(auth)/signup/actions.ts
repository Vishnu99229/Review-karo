"use server";

import { redirect } from "next/navigation";

import { getAppEnv } from "@/lib/env";
import { routes } from "@/lib/constants/routes";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function signup(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const supabase = createSupabaseServerClient();
  const env = getAppEnv();
  let shouldRedirectToLogin = false;

  try {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${env.NEXT_PUBLIC_APP_URL}/auth/callback`,
      },
    });

    if (error) {
      console.error("Signup failed", { email, error });
      shouldRedirectToLogin = true;
    }
  } catch (error) {
    console.error("Unexpected signup failure", { email, error });
    shouldRedirectToLogin = true;
  }

  if (shouldRedirectToLogin) {
    redirect(`${routes.signup}?error=signup_failed`);
  }

  redirect(routes.onboarding);
}
