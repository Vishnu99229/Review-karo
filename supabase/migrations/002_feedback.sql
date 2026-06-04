-- Add public-review URL to businesses (nullable; businesses configure after onboarding)
alter table public.businesses
  add column review_url text;

-- ─── Tables ──────────────────────────────────────────────────────────────────

create table public.feedback_requests (
  id          uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  token       text not null unique check (char_length(token) >= 22),
  label       text,
  status      text not null default 'active' check (status in ('active', 'expired')),
  created_at  timestamptz not null default now(),
  expires_at  timestamptz
);

create index feedback_requests_business_id_idx on public.feedback_requests(business_id);
create index feedback_requests_token_idx       on public.feedback_requests(token);

create table public.feedback_responses (
  id          uuid primary key default gen_random_uuid(),
  request_id  uuid not null references public.feedback_requests(id) on delete cascade,
  business_id uuid not null references public.businesses(id) on delete cascade,
  rating      int  not null check (rating between 1 and 5),
  comment     text,
  cta_clicked boolean not null default false,
  created_at  timestamptz not null default now()
);

create index feedback_responses_business_id_idx on public.feedback_responses(business_id);
create index feedback_responses_request_id_idx  on public.feedback_responses(request_id);

-- ─── RLS ─────────────────────────────────────────────────────────────────────

alter table public.feedback_requests  enable row level security;
alter table public.feedback_responses enable row level security;

-- feedback_requests: owner can read, create, update their own requests
create policy "Feedback requests visible to owner"
  on public.feedback_requests for select to authenticated
  using (
    business_id = (select id from public.businesses where owner_user_id = auth.uid())
  );

create policy "Owners can create feedback requests"
  on public.feedback_requests for insert to authenticated
  with check (
    business_id = (select id from public.businesses where owner_user_id = auth.uid())
  );

create policy "Owners can update feedback requests"
  on public.feedback_requests for update to authenticated
  using (
    business_id = (select id from public.businesses where owner_user_id = auth.uid())
  );

-- feedback_responses: owner can read; no direct insert (only via RPC)
create policy "Feedback responses visible to owner"
  on public.feedback_responses for select to authenticated
  using (
    business_id = (select id from public.businesses where owner_user_id = auth.uid())
  );

-- ─── RPCs (security definer — anon can call, never touch tables directly) ────

-- Returns basic validity info for the public feedback page.
-- Exposes only: valid flag, expired flag, business name (public-facing, not sensitive).
create or replace function public.get_feedback_request_info(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row record;
begin
  select
    fr.status,
    fr.expires_at,
    b.name as business_name
  into v_row
  from public.feedback_requests fr
  join public.businesses b on b.id = fr.business_id
  where fr.token = p_token;

  if not found then
    return jsonb_build_object('valid', false, 'expired', false, 'business_name', null);
  end if;

  if v_row.status = 'expired' or (v_row.expires_at is not null and v_row.expires_at <= now()) then
    return jsonb_build_object('valid', false, 'expired', true, 'business_name', null);
  end if;

  return jsonb_build_object('valid', true, 'expired', false, 'business_name', v_row.business_name);
end;
$$;

-- Validates token, resolves business_id server-side, inserts response.
-- Returns only ok + the business's own review_url (set by the owner, never from client).
create or replace function public.submit_feedback(
  p_token   text,
  p_rating  int,
  p_comment text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_request record;
  v_review_url text;
begin
  if p_rating < 1 or p_rating > 5 then
    return jsonb_build_object('ok', false, 'error', 'invalid_rating', 'review_url', null);
  end if;

  select fr.id, fr.business_id
  into v_request
  from public.feedback_requests fr
  where fr.token = p_token
    and fr.status = 'active'
    and (fr.expires_at is null or fr.expires_at > now());

  if not found then
    -- Same response regardless of whether token exists vs. is expired — no enumeration signal.
    return jsonb_build_object('ok', false, 'error', 'invalid_token', 'review_url', null);
  end if;

  select b.review_url into v_review_url
  from public.businesses b
  where b.id = v_request.business_id;

  insert into public.feedback_responses (request_id, business_id, rating, comment)
  values (v_request.id, v_request.business_id, p_rating, p_comment);

  return jsonb_build_object('ok', true, 'error', null, 'review_url', v_review_url);
end;
$$;

-- Anon can execute RPCs; no table-level grants to anon.
grant execute on function public.get_feedback_request_info(text)            to anon;
grant execute on function public.submit_feedback(text, int, text)           to anon;
