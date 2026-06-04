"use server";

import { redirect } from "next/navigation";

import { getUserMessage } from "@/lib/errors";
import { routes } from "@/lib/constants/routes";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const supabase = createSupabaseServerClient();
  let shouldRedirectToLogin = false;

  try {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("Login failed", { email, error });
      shouldRedirectToLogin = true;
    }
  } catch (error) {
    console.error("Unexpected login failure", { email, error });
    const message = encodeURIComponent(
      getUserMessage(error, "We could not log you in. Try again."),
    );
    redirect(`${routes.login}?message=${message}`);
  }

  if (shouldRedirectToLogin) {
    redirect(`${routes.login}?error=login_failed`);
  }

  redirect(routes.dashboard);
}
