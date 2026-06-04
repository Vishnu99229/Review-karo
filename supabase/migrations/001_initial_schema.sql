create extension if not exists pgcrypto;

create type public.business_industry as enum (
  'clinic',
  'gym',
  'restaurant',
  'salon',
  'real_estate',
  'retail',
  'other'
);

create type public.review_platform as enum (
  'google',
  'practo',
  'magicbricks',
  'justdial',
  'zomato'
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 120),
  industry public.business_industry not null,
  city text not null check (char_length(trim(city)) between 2 and 80),
  owner_phone_e164 text not null check (owner_phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  primary_review_platform public.review_platform not null,
  onboarding_completed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_user_id)
);

create index businesses_owner_user_id_idx on public.businesses(owner_user_id);

create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

create trigger businesses_set_updated_at
before update on public.businesses
for each row
execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.businesses enable row level security;

create policy "Profiles are visible to their owner"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

create policy "Users can insert their own profile"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

create policy "Users can update their own profile"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Businesses are visible to their owner"
on public.businesses
for select
to authenticated
using (auth.uid() = owner_user_id);

create policy "Users can insert their own business"
on public.businesses
for insert
to authenticated
with check (auth.uid() = owner_user_id);

create policy "Users can update their own business"
on public.businesses
for update
to authenticated
using (auth.uid() = owner_user_id)
with check (auth.uid() = owner_user_id);
