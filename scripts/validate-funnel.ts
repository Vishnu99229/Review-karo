import { config } from "dotenv";
config({ path: ".env.local" });

import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

// ─── Environment ─────────────────────────────────────────────────────────────

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !anonKey || !serviceKey) {
  console.error("Missing env vars — check .env.local");
  process.exit(1);
}

// TypeScript doesn't narrow through process.exit, so assert here.
const supabaseUrl: string = url;
const supabaseAnonKey: string = anonKey;
const supabaseServiceKey: string = serviceKey;

// Untyped clients — the Database generic requires __InternalSupabase which hand-written
// types don't have. Types don't affect runtime behaviour; this is a validation script.
const admin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const anon = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
});

// ─── Test runner ─────────────────────────────────────────────────────────────

let passed = 0;
let failed = 0;
let testNum = 0;

function ok(label: string) {
  testNum++;
  passed++;
  console.log(` ✓ ${String(testNum).padStart(2, "0")}  ${label}`);
}

function fail(label: string, detail?: string) {
  testNum++;
  failed++;
  console.log(` ✗ ${String(testNum).padStart(2, "0")}  FAIL: ${label}${detail ? ` — ${detail}` : ""}`);
}

function assert(condition: boolean, passLabel: string, failLabel: string, detail?: string) {
  if (condition) ok(passLabel);
  else fail(failLabel, detail);
}

function makeToken(): string {
  return randomBytes(24).toString("base64url");
}

// ─── Cleanup state ───────────────────────────────────────────────────────────

const createdUserIds: string[] = [];
const createdBusinessIds: string[] = [];

// ─── Main ────────────────────────────────────────────────────────────────────

async function main() {
  // Quick reachability check
  const { error: pingErr } = await admin.from("businesses").select("id").limit(1);
  if (pingErr && pingErr.message.includes("fetch")) {
    console.error("Supabase is not reachable — is `supabase start` running?");
    process.exit(1);
  }

  console.log("\nReviewKaro — Feedback Funnel Validation\n");

  try {
    // ── Setup: test user 1 + business ────────────────────────────────────────

    const email1 = `funnel-${Date.now()}-u1@example.com`;
    const { data: userData1, error: signupErr1 } = await admin.auth.admin.createUser({
      email: email1,
      password: "Password123!",
      email_confirm: true,
    });
    if (signupErr1 || !userData1?.user) {
      fail("Created test user 1", signupErr1?.message);
      return;
    }
    const userId1 = userData1.user.id;
    createdUserIds.push(userId1);

    const { data: biz1Data, error: bizErr1 } = await admin
      .from("businesses")
      .insert({
        owner_user_id: userId1,
        name: "Funnel Test Clinic",
        industry: "clinic",
        city: "Mumbai",
        owner_phone_e164: "+919876543210",
        primary_review_platform: "google",
        review_url: "https://g.page/test-business/review",
      })
      .select("id")
      .single();

    if (bizErr1 || !biz1Data) {
      fail("Created test business 1", bizErr1?.message);
      return;
    }
    const bizId1 = biz1Data.id;
    createdBusinessIds.push(bizId1);
    ok("Created test user 1 + business (review_url set)");

    // ── Authenticated client as user 1 ────────────────────────────────────────

    const authed1 = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } });
    const { error: signInErr } = await authed1.auth.signInWithPassword({
      email: email1,
      password: "Password123!",
    });
    if (signInErr) {
      fail("Signed in as user 1", signInErr.message);
      return;
    }

    // ── Test 2-3: Request generation ──────────────────────────────────────────

    const token1 = makeToken();
    const { data: req1Data, error: req1Err } = await authed1
      .from("feedback_requests")
      .insert({ business_id: bizId1, token: token1, label: "Test request 1" })
      .select("id, token")
      .single();

    if (req1Err || !req1Data) {
      fail("Feedback request created with 32-char token", req1Err?.message);
      return;
    }
    assert(token1.length >= 22, "Token is ≥ 22 chars", "Token too short", `length=${token1.length}`);

    const { data: readReqs, error: readReqErr } = await authed1
      .from("feedback_requests")
      .select("id")
      .eq("business_id", bizId1);
    assert(
      !readReqErr && (readReqs ?? []).length === 1,
      "Feedback request is readable by authenticated owner",
      "Owner cannot read own feedback request",
      readReqErr?.message,
    );

    // ── Tests 4-5: Happy path anon submission ─────────────────────────────────

    const { data: infoData, error: infoErr } = await anon.rpc("get_feedback_request_info", {
      p_token: token1,
    });
    assert(
      !infoErr && infoData?.valid === true,
      "get_feedback_request_info: valid token returns valid=true + business name",
      "get_feedback_request_info failed for valid token",
      infoErr?.message ?? JSON.stringify(infoData),
    );
    // Verify no business_id or review_url in the info response
    const infoKeys = Object.keys(infoData ?? {});
    assert(
      !infoKeys.includes("business_id") && !infoKeys.includes("review_url"),
      "get_feedback_request_info: no business_id or review_url leaked",
      "get_feedback_request_info: leaks tenant data",
      `keys: ${infoKeys.join(", ")}`,
    );

    const { data: sub1, error: sub1Err } = await anon.rpc("submit_feedback", {
      p_token: token1,
      p_rating: 4,
      p_comment: "Great service",
    });
    assert(
      !sub1Err && sub1?.ok === true,
      "submit_feedback: rating=4 succeeds and returns ok=true",
      "submit_feedback: rating=4 failed",
      sub1Err?.message ?? JSON.stringify(sub1),
    );
    assert(
      sub1?.review_url === "https://g.page/test-business/review",
      "submit_feedback: returns correct review_url",
      "submit_feedback: wrong or missing review_url",
      `got: ${sub1?.review_url}`,
    );
    const firstReviewUrl = sub1?.review_url;

    // Test 6: second submission on same token (implementation allows it — just verify no phantom row discrepancy)
    const { data: sub1b, error: sub1bErr } = await anon.rpc("submit_feedback", {
      p_token: token1,
      p_rating: 2,
      p_comment: "Second try",
    });
    const { data: responseCount, error: rcErr } = await authed1
      .from("feedback_responses")
      .select("id", { count: "exact" })
      .eq("business_id", bizId1);
    const count1 = (responseCount ?? []).length;
    // Either one response (blocked) or two responses (allowed) is valid — just not an unexpected error
    assert(
      !sub1bErr || sub1b !== null,
      `Second submission on same token: ${count1 === 1 ? "idempotent (1 row)" : `allowed (${count1} rows)`}`,
      "Second submission caused unexpected error",
      sub1bErr?.message,
    );

    // ── Tests 7-9: Compliance — no rating-based gating ────────────────────────

    const token2 = makeToken();
    await authed1
      .from("feedback_requests")
      .insert({ business_id: bizId1, token: token2, label: "Compliance check low" })
      .throwOnError();

    const { data: subLow, error: subLowErr } = await anon.rpc("submit_feedback", {
      p_token: token2,
      p_rating: 1,
      p_comment: "Terrible",
    });
    assert(
      !subLowErr && subLow?.ok === true && subLow?.review_url === firstReviewUrl,
      "Compliance: rating=1 returns same review_url as rating=4 (no gating)",
      "Compliance VIOLATION: rating=1 returns different review_url",
      `expected=${firstReviewUrl} got=${subLow?.review_url}`,
    );

    const token3 = makeToken();
    await authed1
      .from("feedback_requests")
      .insert({ business_id: bizId1, token: token3, label: "Compliance check high" })
      .throwOnError();

    const { data: subHigh, error: subHighErr } = await anon.rpc("submit_feedback", {
      p_token: token3,
      p_rating: 5,
      p_comment: "Excellent!",
    });
    assert(
      !subHighErr && subHigh?.ok === true && subHigh?.review_url === firstReviewUrl,
      "Compliance: rating=5 returns same review_url as rating=4 (no gating)",
      "Compliance VIOLATION: rating=5 returns different review_url",
      `expected=${firstReviewUrl} got=${subHigh?.review_url}`,
    );

    // ── Tests 10-13: Security checks ──────────────────────────────────────────

    const { data: garbageInfo, error: garbageInfoErr } = await anon.rpc("get_feedback_request_info", {
      p_token: "aaaa-not-real",
    });
    assert(
      !garbageInfoErr && garbageInfo?.valid === false,
      "get_feedback_request_info: garbage token returns valid=false (no error/stack trace)",
      "get_feedback_request_info: garbage token caused error or returned valid=true",
      garbageInfoErr?.message ?? JSON.stringify(garbageInfo),
    );

    const { data: garbageSub, error: garbageSubErr } = await anon.rpc("submit_feedback", {
      p_token: "aaaa-not-real",
      p_rating: 5,
      p_comment: null,
    });
    assert(
      !garbageSubErr && garbageSub?.ok === false,
      "submit_feedback: garbage token fails gracefully (ok=false, no exception)",
      "submit_feedback: garbage token caused unexpected behavior",
      garbageSubErr?.message ?? JSON.stringify(garbageSub),
    );

    const { data: anonSelect, error: anonSelectErr } = await anon
      .from("feedback_requests")
      .select("id");
    assert(
      !anonSelectErr && (anonSelect ?? []).length === 0,
      "Anon direct SELECT on feedback_requests returns 0 rows",
      "Anon can directly read feedback_requests",
      `rows: ${(anonSelect ?? []).length}`,
    );

    const { error: anonInsertErr } = await anon.from("feedback_responses").insert({
      request_id: req1Data.id,
      business_id: bizId1,
      rating: 5,
    });
    assert(
      Boolean(anonInsertErr),
      "Anon direct INSERT into feedback_responses is blocked",
      "Anon could directly insert into feedback_responses",
      `error: ${anonInsertErr?.message ?? "none"}`,
    );

    // ── Tests 14-16: Tenant isolation ─────────────────────────────────────────

    const email2 = `funnel-${Date.now()}-u2@example.com`;
    const { data: userData2, error: signupErr2 } = await admin.auth.admin.createUser({
      email: email2,
      password: "Password123!",
      email_confirm: true,
    });
    if (signupErr2 || !userData2?.user) {
      fail("Created test user 2", signupErr2?.message);
    } else {
      const userId2 = userData2.user.id;
      createdUserIds.push(userId2);
      ok("Created test user 2 for tenant isolation check");

      const { data: biz2Data } = await admin
        .from("businesses")
        .insert({
          owner_user_id: userId2,
          name: "Tenant B Gym",
          industry: "gym",
          city: "Delhi",
          owner_phone_e164: "+919876543211",
          primary_review_platform: "google",
        })
        .select("id")
        .single();

      if (biz2Data) {
        createdBusinessIds.push(biz2Data.id);

        const authed2 = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } });
        await authed2.auth.signInWithPassword({ email: email2, password: "Password123!" });

        const { data: u2Responses } = await authed2
          .from("feedback_responses")
          .select("id")
          .eq("business_id", bizId1);
        assert(
          (u2Responses ?? []).length === 0,
          "Tenant isolation: user 2 cannot see user 1's feedback_responses",
          "Tenant isolation FAIL: user 2 can see user 1's feedback_responses",
          `rows: ${(u2Responses ?? []).length}`,
        );

        const { data: u2Requests } = await authed2
          .from("feedback_requests")
          .select("id")
          .eq("business_id", bizId1);
        assert(
          (u2Requests ?? []).length === 0,
          "Tenant isolation: user 2 cannot see user 1's feedback_requests",
          "Tenant isolation FAIL: user 2 can see user 1's feedback_requests",
          `rows: ${(u2Requests ?? []).length}`,
        );
      }
    }

    // ── Tests 17-18: Missing review_url edge case ─────────────────────────────

    const email3 = `funnel-${Date.now()}-u3@example.com`;
    const { data: userData3 } = await admin.auth.admin.createUser({
      email: email3,
      password: "Password123!",
      email_confirm: true,
    });
    if (userData3?.user) {
      createdUserIds.push(userData3.user.id);
      const { data: biz3Data } = await admin
        .from("businesses")
        .insert({
          owner_user_id: userData3.user.id,
          name: "No-URL Business",
          industry: "retail",
          city: "Chennai",
          owner_phone_e164: "+919876543212",
          primary_review_platform: "google",
          review_url: null,
        })
        .select("id")
        .single();

      if (biz3Data) {
        createdBusinessIds.push(biz3Data.id);

        const tokenNull = makeToken();
        await admin
          .from("feedback_requests")
          .insert({ business_id: biz3Data.id, token: tokenNull, label: "No URL test" })
          .throwOnError();

        const { data: subNull, error: subNullErr } = await anon.rpc("submit_feedback", {
          p_token: tokenNull,
          p_rating: 3,
          p_comment: "Average",
        });
        assert(
          !subNullErr && subNull?.ok === true && subNull?.review_url === null,
          "Missing review_url: submit succeeds and returns review_url=null (no crash)",
          "Missing review_url: submission failed or returned unexpected value",
          subNullErr?.message ?? JSON.stringify(subNull),
        );
      }
    }
  } finally {
    // ── Cleanup ───────────────────────────────────────────────────────────────
    console.log("\nCleaning up…");

    for (const bizId of createdBusinessIds) {
      await admin.from("feedback_responses").delete().eq("business_id", bizId);
      await admin.from("feedback_requests").delete().eq("business_id", bizId);
      await admin.from("businesses").delete().eq("id", bizId);
    }

    for (const userId of createdUserIds) {
      await admin.auth.admin.deleteUser(userId);
    }

    // Verify zero orphans
    let orphanCount = 0;
    for (const bizId of createdBusinessIds) {
      const { data } = await admin.from("businesses").select("id").eq("id", bizId);
      orphanCount += (data ?? []).length;
    }

    testNum++;
    if (orphanCount === 0) {
      passed++;
      console.log(` ✓ ${String(testNum).padStart(2, "0")}  Cleanup complete — zero orphans`);
    } else {
      failed++;
      console.log(` ✗ ${String(testNum).padStart(2, "0")}  FAIL: Cleanup left ${orphanCount} orphan row(s)`);
    }

    // ── Results ───────────────────────────────────────────────────────────────
    console.log(`\nResults: ${passed}/${passed + failed} passed${failed > 0 ? `, ${failed} failed` : ""}`);
  }
}

main().then(() => {
  process.exit(failed > 0 ? 1 : 0);
}).catch((err: unknown) => {
  console.error("Unhandled error:", err instanceof Error ? err.message : err);
  process.exit(1);
});
