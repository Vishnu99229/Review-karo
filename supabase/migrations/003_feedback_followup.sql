-- resolved_at: nullable timestamp so owners can mark responses as followed-up
alter table public.feedback_responses
  add column resolved_at timestamptz null;

-- Owners can update their own responses (needed for resolved_at workflow)
-- No anon UPDATE policy — anon has execute-only on RPCs, nothing on tables.
create policy "Owners can update their own feedback responses"
  on public.feedback_responses for update to authenticated
  using (
    business_id = (select id from public.businesses where owner_user_id = auth.uid())
  )
  with check (
    business_id = (select id from public.businesses where owner_user_id = auth.uid())
  );

-- Re-create submit_feedback to also return response_id (non-breaking addition).
-- Anon grant already exists; no need to re-grant.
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
  v_request    record;
  v_review_url text;
  v_response_id uuid;
begin
  if p_rating < 1 or p_rating > 5 then
    return jsonb_build_object('ok', false, 'error', 'invalid_rating', 'review_url', null, 'response_id', null);
  end if;

  select fr.id, fr.business_id
  into v_request
  from public.feedback_requests fr
  where fr.token = p_token
    and fr.status = 'active'
    and (fr.expires_at is null or fr.expires_at > now());

  if not found then
    return jsonb_build_object('ok', false, 'error', 'invalid_token', 'review_url', null, 'response_id', null);
  end if;

  select b.review_url into v_review_url
  from public.businesses b
  where b.id = v_request.business_id;

  insert into public.feedback_responses (request_id, business_id, rating, comment)
  values (v_request.id, v_request.business_id, p_rating, p_comment)
  returning id into v_response_id;

  return jsonb_build_object('ok', true, 'error', null, 'review_url', v_review_url, 'response_id', v_response_id);
end;
$$;

-- Mark CTA clicked by response_id (soft analytic — anon-callable with an unguessable UUID).
create or replace function public.mark_cta_clicked(p_response_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.feedback_responses
  set cta_clicked = true
  where id = p_response_id;
end;
$$;

grant execute on function public.mark_cta_clicked(uuid) to anon;
