import { config } from "dotenv";
config({ path: ".env.local" });

import { randomBytes } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../lib/db/types";

function makeToken(): string {
  return randomBytes(24).toString("base64url"); // 32 URL-safe chars
}

type AuthedClient = { id: string; client: SupabaseClient<Database> };

function loadEnv() {
  if (existsSync(".env.local")) {
    for (const line of readFileSync(".env.local", "utf8").split("\n")) {
      const match = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
    }
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }
  if (!serviceKey) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY — required for test-user cleanup. " +
        "Run `pnpm dlx supabase status` and copy the service_role key to .env.local.",
    );
  }
  return { url, key, serviceKey };
}

function assertResult(condition: boolean, message: string) {
  if (!condition) throw new Error(`FAIL ${message}`);
  console.log(`PASS ${message}`);
}

async function signUp(
  url: string,
  key: string,
  label: string,
): Promise<AuthedClient> {
  const client = createClient<Database>(url, key, { auth: { persistSession: false } });
  const email = `rls-${Date.now()}-${label}@example.com`;
  const { data, error } = await client.auth.signUp({ email, password: "Password123!" });
  if (error || !data.session || !data.user) {
    throw new Error(`Signup failed for ${label}: ${error?.message}`);
  }
  client.auth.setSession(data.session);
  return { id: data.user.id, client };
}

async function expectRows<T>(
  result: { data: T[] | null; error: { message: string } | null },
  count: number,
  message: string,
) {
  if (result.error) throw new Error(`${message}: ${result.error.message}`);
  assertResult((result.data ?? []).length === count, message);
}

async function expectBlocked(
  result: { error: { message: string } | null },
  message: string,
) {
  assertResult(Boolean(result.error), `${message} (${result.error?.message ?? "no error"})`);
}

async function main() {
  const { url, key, serviceKey } = loadEnv();
  const adminClient = createClient<Database>(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const createdUserIds: string[] = [];

  try {
    const a = await signUp(url, key, "a");
    const b = await signUp(url, key, "b");
    createdUserIds.push(a.id, b.id);

    // ── Sprint 1: profiles + businesses ──────────────────────────────────────

    await a.client
      .from("profiles")
      .insert({ id: a.id, email: "rls-a@example.com" })
      .throwOnError();

    const { data: businessAData } = await a.client
      .from("businesses")
      .insert({
        owner_user_id: a.id,
        name: "User A Clinic",
        industry: "clinic",
        city: "Mumbai",
        owner_phone_e164: "+919876543210",
        primary_review_platform: "google",
        review_url: "https://g.page/r/a/review",
      })
      .select("id")
      .single()
      .throwOnError();

    const businessAId = businessAData?.id ?? "";

    await expectRows(
      await a.client.from("businesses").select("id").eq("owner_user_id", a.id),
      1,
      "User A can read own business",
    );
    await expectBlocked(
      await a.client.from("businesses").insert({
        owner_user_id: b.id,
        name: "Illegal Business",
        industry: "clinic",
        city: "Pune",
        owner_phone_e164: "+919876543211",
        primary_review_platform: "google",
      }),
      "User A cannot insert business as User B",
    );
    await expectRows(
      await a.client.from("profiles").select("id").eq("id", a.id),
      1,
      "User A can read own profile",
    );
    await expectBlocked(
      await a.client.from("profiles").insert({ id: b.id, email: "illegal@example.com" }),
      "User A cannot insert profile as User B",
    );

    await b.client
      .from("profiles")
      .insert({ id: b.id, email: "rls-b@example.com" })
      .throwOnError();
    const { data: businessBData } = await b.client
      .from("businesses")
      .insert({
        owner_user_id: b.id,
        name: "User B Gym",
        industry: "gym",
        city: "Delhi",
        owner_phone_e164: "+919876543212",
        primary_review_platform: "google",
      })
      .select("id")
      .single()
      .throwOnError();

    const businessBId = businessBData?.id ?? "";

    await expectRows(
      await a.client.from("businesses").select("id").eq("owner_user_id", b.id),
      0,
      "User A cannot read User B business",
    );
    await expectRows(
      await a.client.from("businesses").update({ city: "Blocked" }).eq("owner_user_id", b.id).select("id"),
      0,
      "User A cannot update User B business",
    );
    await expectRows(
      await a.client.from("businesses").delete().eq("owner_user_id", b.id).select("id"),
      0,
      "User A cannot delete User B business",
    );
    await expectRows(
      await a.client.from("profiles").select("id").eq("id", b.id),
      0,
      "User A cannot read User B profile",
    );
    await expectRows(
      await a.client.from("profiles").update({ full_name: "Blocked" }).eq("id", b.id).select("id"),
      0,
      "User A cannot update User B profile",
    );
    await expectRows(
      await a.client.from("profiles").delete().eq("id", b.id).select("id"),
      0,
      "User A cannot delete User B profile",
    );

    // ── Sprint 2: feedback_requests ───────────────────────────────────────────

    // User A creates own feedback request
    const { data: reqAData } = await a.client
      .from("feedback_requests")
      .insert({ business_id: businessAId, token: makeToken(), label: "Test A" })
      .select("id, token")
      .single()
      .throwOnError();

    const tokenA = reqAData?.token ?? "";

    await expectRows(
      await a.client.from("feedback_requests").select("id").eq("business_id", businessAId),
      1,
      "User A can read own feedback requests",
    );

    // User A cannot read User B requests
    const { data: reqBData } = await adminClient
      .from("feedback_requests")
      .insert({ business_id: businessBId, token: makeToken(), label: "Test B" })
      .select("id")
      .single()
      .throwOnError();
    await expectRows(
      await a.client.from("feedback_requests").select("id").eq("business_id", businessBId),
      0,
      "User A cannot read User B feedback requests",
    );

    // User A cannot insert request for User B
    await expectBlocked(
      await a.client.from("feedback_requests").insert({
        business_id: businessBId,
        token: makeToken(),
      }),
      "User A cannot insert feedback request for User B",
    );

    // Direct insert into feedback_responses must be blocked for any authenticated user
    await expectBlocked(
      await a.client.from("feedback_responses").insert({
        request_id: reqAData?.id ?? "",
        business_id: businessAId,
        rating: 5,
      }),
      "Direct insert into feedback_responses is blocked for authenticated role",
    );

    // ── Sprint 2: RPCs (callable by anon) ────────────────────────────────────
    const anonClient = createClient<Database>(url, key, { auth: { persistSession: false } });

    // get_feedback_request_info: valid token
    const { data: infoValid } = await anonClient
      .rpc("get_feedback_request_info", { p_token: tokenA })
      .throwOnError();
    assertResult(
      infoValid?.valid === true,
      "get_feedback_request_info returns valid=true for valid token",
    );
    assertResult(
      typeof infoValid?.business_name === "string",
      "get_feedback_request_info returns business_name for valid token",
    );

    // get_feedback_request_info: garbage token leaks nothing
    const { data: infoGarbage } = await anonClient
      .rpc("get_feedback_request_info", { p_token: "garbage-that-does-not-exist" })
      .throwOnError();
    assertResult(
      infoGarbage?.valid === false,
      "get_feedback_request_info returns valid=false for garbage token",
    );
    assertResult(
      infoGarbage?.business_name === null,
      "get_feedback_request_info leaks no business_name for garbage token",
    );

    // submit_feedback: valid token inserts response
    const { data: submitOk } = await anonClient
      .rpc("submit_feedback", { p_token: tokenA, p_rating: 4, p_comment: "Great!" })
      .throwOnError();
    assertResult(submitOk?.ok === true, "submit_feedback succeeds for valid token");

    // Verify response was inserted and business_id is correct (not from client)
    await expectRows(
      await a.client
        .from("feedback_responses")
        .select("id")
        .eq("business_id", businessAId)
        .eq("rating", 4),
      1,
      "submit_feedback wrote correct business_id server-side",
    );

    // submit_feedback: User A cannot read User B responses
    await expectRows(
      await a.client.from("feedback_responses").select("id").eq("business_id", businessBId),
      0,
      "User A cannot read User B feedback responses",
    );

    // submit_feedback: garbage token fails without leaking data
    const { data: submitBad } = await anonClient
      .rpc("submit_feedback", { p_token: "garbage-token-xyz", p_rating: 5, p_comment: null })
      .throwOnError();
    assertResult(submitBad?.ok === false, "submit_feedback rejects garbage token");
    assertResult(submitBad?.review_url === null, "submit_feedback leaks no review_url for garbage token");

    // submit_feedback: invalid rating rejected
    const { data: submitBadRating } = await anonClient
      .rpc("submit_feedback", { p_token: tokenA, p_rating: 6, p_comment: null })
      .throwOnError();
    assertResult(
      submitBadRating?.ok === false,
      "submit_feedback rejects out-of-range rating (6)",
    );

    // Anon cannot select from tables directly — RLS returns 0 rows (not an error) for unauthorized reads
    await expectRows(
      await anonClient.from("feedback_requests").select("id"),
      0,
      "Anon cannot select from feedback_requests (gets 0 rows)",
    );
    await expectRows(
      await anonClient.from("feedback_responses").select("id"),
      0,
      "Anon cannot select from feedback_responses (gets 0 rows)",
    );

    // ── Sprint 2: resolved_at update policy ───────────────────────────────────

    // Fetch the response inserted above so we have its id
    const { data: ownedResponses } = await a.client
      .from("feedback_responses")
      .select("id")
      .eq("business_id", businessAId)
      .eq("rating", 4)
      .limit(1);
    const ownResponseId = ownedResponses?.[0]?.id ?? "";

    // User A can update resolved_at on their own response
    const { data: updatedOwn, error: updateOwnErr } = await a.client
      .from("feedback_responses")
      .update({ resolved_at: new Date().toISOString() })
      .eq("id", ownResponseId)
      .select("id");
    assertResult(
      !updateOwnErr && (updatedOwn ?? []).length === 1,
      "Owner can update resolved_at on own feedback response",
    );

    // User A cannot update User B's responses (RLS returns 0 affected rows)
    const { data: updateCrossTenant } = await a.client
      .from("feedback_responses")
      .update({ resolved_at: new Date().toISOString() })
      .eq("business_id", businessBId)
      .select("id");
    assertResult(
      (updateCrossTenant ?? []).length === 0,
      "User A cannot update User B feedback responses via resolved_at",
    );

    // Anon cannot update resolved_at — no UPDATE policy for anon role
    const { data: anonUpdate } = await anonClient
      .from("feedback_responses")
      .update({ resolved_at: new Date().toISOString() })
      .eq("id", ownResponseId)
      .select("id");
    assertResult(
      (anonUpdate ?? []).length === 0,
      "Anon cannot update feedback_responses (0 rows affected)",
    );

    console.log("\nAll invariants passed.");
  } finally {
    // Clean up all test users using service role — no orphans left behind.
    for (const userId of createdUserIds) {
      const { error } = await adminClient.auth.admin.deleteUser(userId);
      if (error) {
        console.warn(`Warning: could not delete test user ${userId}: ${error.message}`);
      }
    }
    if (createdUserIds.length > 0) {
      console.log(`Cleaned up ${createdUserIds.length} test user(s).`);
    }
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
