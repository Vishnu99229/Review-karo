import { NextResponse, type NextRequest } from "next/server";

import { routes } from "@/lib/constants/routes";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(new URL(routes.login, request.url));
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    console.error("Auth callback failed", { error });
    return NextResponse.redirect(new URL(`${routes.login}?error=callback_failed`, request.url));
  }

  return NextResponse.redirect(new URL(routes.dashboard, request.url));
}
