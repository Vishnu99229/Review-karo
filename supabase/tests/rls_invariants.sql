begin;

do $$
declare
  user_a constant uuid := '00000000-0000-0000-0000-0000000000a1';
  user_b constant uuid := '00000000-0000-0000-0000-0000000000b2';
  v_business_a_id uuid;
  v_business_b_id uuid;
  v_request_a_id  uuid;
  v_request_b_id  uuid;
  row_count        integer;
  affected_rows    integer;
  rpc_result       jsonb;
begin
  -- ── Schema guard ────────────────────────────────────────────────────────────
  if (
    select array_agg(tablename::text order by tablename)
    from pg_tables
    where schemaname = 'public'
  ) <> array['businesses', 'feedback_requests', 'feedback_responses', 'profiles'] then
    raise exception 'Unexpected public tables: %', (
      select array_agg(tablename::text order by tablename)
      from pg_tables
      where schemaname = 'public'
    );
  end if;
  raise notice 'PASS public schema has exactly the expected tables';

  -- ── Seed test users ─────────────────────────────────────────────────────────
  insert into auth.users (id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
  values
    (user_a, 'authenticated', 'authenticated', 'rls-a@example.com', crypt('password', gen_salt('bf')), now(), '{}', '{}', now(), now()),
    (user_b, 'authenticated', 'authenticated', 'rls-b@example.com', crypt('password', gen_salt('bf')), now(), '{}', '{}', now(), now());

  insert into public.profiles (id, email) values
    (user_a, 'rls-a@example.com'),
    (user_b, 'rls-b@example.com');

  insert into public.businesses (owner_user_id, name, industry, city, owner_phone_e164, primary_review_platform, review_url)
  values
    (user_a, 'User A Clinic', 'clinic', 'Mumbai', '+919876543210', 'google', 'https://g.page/r/a/review')
  returning id into v_business_a_id;

  insert into public.businesses (owner_user_id, name, industry, city, owner_phone_e164, primary_review_platform)
  values
    (user_b, 'User B Gym', 'gym', 'Delhi', '+919876543212', 'google')
  returning id into v_business_b_id;

  -- Seed feedback_requests for both users (as postgres, bypassing RLS)
  insert into public.feedback_requests (business_id, token, label)
  values (v_business_a_id, 'tok_aaaa_valid_22chars_long', 'A token')
  returning id into v_request_a_id;

  insert into public.feedback_requests (business_id, token, label)
  values (v_business_b_id, 'tok_bbbb_valid_22chars_long', 'B token')
  returning id into v_request_b_id;

  -- ── User A session ──────────────────────────────────────────────────────────
  perform set_config('request.jwt.claim.sub', user_a::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  set local role authenticated;

  -- Sprint 1 invariants
  select count(*) into row_count from public.businesses where owner_user_id = user_a;
  assert row_count = 1, 'User A cannot read own business';
  raise notice 'PASS User A can read own business';

  begin
    insert into public.businesses (owner_user_id, name, industry, city, owner_phone_e164, primary_review_platform)
    values (user_b, 'Illegal Business', 'clinic', 'Pune', '+919876543211', 'google');
    raise exception 'User A inserted a business for User B';
  exception
    when insufficient_privilege then raise notice 'PASS User A cannot insert business as User B';
  end;

  select count(*) into row_count from public.profiles where id = user_a;
  assert row_count = 1, 'User A cannot read own profile';
  raise notice 'PASS User A can read own profile';

  begin
    insert into public.profiles (id, email) values (user_b, 'illegal@example.com');
    raise exception 'User A inserted a profile for User B';
  exception
    when insufficient_privilege then raise notice 'PASS User A cannot insert profile as User B';
  end;

  -- feedback_requests: User A can read own requests
  select count(*) into row_count
  from public.feedback_requests
  where business_id = v_business_a_id;
  assert row_count = 1, 'User A cannot read own feedback requests';
  raise notice 'PASS User A can read own feedback requests';

  -- feedback_requests: User A cannot read User B requests
  select count(*) into row_count
  from public.feedback_requests
  where business_id = v_business_b_id;
  assert row_count = 0, 'User A can read User B feedback requests';
  raise notice 'PASS User A cannot read User B feedback requests';

  -- feedback_requests: User A cannot insert directly for User B
  begin
    insert into public.feedback_requests (business_id, token)
    values (v_business_b_id, 'tok_illegal_22chars_longXX');
    raise exception 'User A inserted feedback request for User B';
  exception
    when insufficient_privilege then raise notice 'PASS User A cannot insert feedback request for User B';
  end;

  -- feedback_responses: User A cannot insert directly (only via RPC)
  begin
    insert into public.feedback_responses (request_id, business_id, rating)
    values (v_request_a_id, v_business_a_id, 5);
    raise exception 'Direct insert into feedback_responses succeeded (should be blocked)';
  exception
    when insufficient_privilege then raise notice 'PASS Direct insert into feedback_responses is blocked for authenticated role';
  end;

  -- ── Restore postgres role to check cross-tenant RPC behavior ────────────────
  reset role;

  -- RPC: valid token returns business name and valid=true
  rpc_result := public.get_feedback_request_info('tok_aaaa_valid_22chars_long');
  assert (rpc_result->>'valid')::boolean = true, 'get_feedback_request_info: valid token should return valid=true';
  assert rpc_result->>'business_name' = 'User A Clinic', 'get_feedback_request_info: wrong business name';
  raise notice 'PASS get_feedback_request_info returns correct data for valid token';

  -- RPC: garbage token returns valid=false (no tenant data leaked)
  rpc_result := public.get_feedback_request_info('garbage_token_that_does_not_exist');
  assert (rpc_result->>'valid')::boolean = false, 'get_feedback_request_info: garbage token should return valid=false';
  assert rpc_result->>'business_name' is null or rpc_result->>'business_name' = 'null',
    'get_feedback_request_info: garbage token must not leak business_name';
  raise notice 'PASS get_feedback_request_info leaks no data for invalid token';

  -- RPC: submit_feedback writes response with correct business_id (server-side, not from client)
  rpc_result := public.submit_feedback('tok_aaaa_valid_22chars_long', 4, 'Great service');
  assert (rpc_result->>'ok')::boolean = true, 'submit_feedback: valid submission should succeed';
  raise notice 'PASS submit_feedback inserts response for valid token';

  select count(*) into row_count
  from public.feedback_responses
  where business_id = v_business_a_id and rating = 4;
  assert row_count = 1, 'submit_feedback: response not found in feedback_responses';
  raise notice 'PASS submit_feedback wrote correct business_id server-side';

  -- RPC: submit_feedback with garbage token returns error, no insert
  rpc_result := public.submit_feedback('garbage_token_that_does_not_exist', 5, null);
  assert (rpc_result->>'ok')::boolean = false, 'submit_feedback: garbage token should fail';
  assert rpc_result->>'review_url' = 'null' or rpc_result->>'review_url' is null,
    'submit_feedback: garbage token must not return review_url';
  raise notice 'PASS submit_feedback rejects invalid token without leaking data';

  -- RPC: invalid rating is rejected
  rpc_result := public.submit_feedback('tok_aaaa_valid_22chars_long', 6, null);
  assert (rpc_result->>'ok')::boolean = false, 'submit_feedback: rating 6 should be rejected';
  raise notice 'PASS submit_feedback rejects out-of-range rating';

  -- ── User A cross-tenant read ─────────────────────────────────────────────────
  perform set_config('request.jwt.claim.sub', user_a::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  set local role authenticated;

  select count(*) into row_count from public.businesses where owner_user_id = user_b;
  assert row_count = 0, 'User A can read User B business';
  raise notice 'PASS User A cannot read User B business';

  update public.businesses set city = 'Blocked' where owner_user_id = user_b;
  get diagnostics affected_rows = row_count;
  assert affected_rows = 0, 'User A can update User B business';
  raise notice 'PASS User A cannot update User B business';

  delete from public.businesses where owner_user_id = user_b;
  get diagnostics affected_rows = row_count;
  assert affected_rows = 0, 'User A can delete User B business';
  raise notice 'PASS User A cannot delete User B business';

  select count(*) into row_count from public.profiles where id = user_b;
  assert row_count = 0, 'User A can read User B profile';
  raise notice 'PASS User A cannot read User B profile';

  update public.profiles set full_name = 'Blocked' where id = user_b;
  get diagnostics affected_rows = row_count;
  assert affected_rows = 0, 'User A can update User B profile';
  raise notice 'PASS User A cannot update User B profile';

  delete from public.profiles where id = user_b;
  get diagnostics affected_rows = row_count;
  assert affected_rows = 0, 'User A can delete User B profile';
  raise notice 'PASS User A cannot delete User B profile';

  -- feedback_responses: User A cannot read User B responses
  select count(*) into row_count from public.feedback_responses where business_id = v_business_b_id;
  assert row_count = 0, 'User A can read User B feedback responses';
  raise notice 'PASS User A cannot read User B feedback responses';
end $$;

rollback;
