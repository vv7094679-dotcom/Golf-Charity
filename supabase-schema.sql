-- ═══════════════════════════════════════════════════════
-- GolfDraw Platform — Supabase Schema
-- Run this in your Supabase SQL Editor (new project)
-- ═══════════════════════════════════════════════════════

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── PROFILES ────────────────────────────────────────────
create table public.profiles (
  id                    uuid references auth.users on delete cascade primary key,
  full_name             text,
  avatar_url            text,
  phone                 text,
  subscription_status   text not null default 'inactive'
                          check (subscription_status in ('active','inactive','lapsed','cancelled')),
  subscription_plan     text check (subscription_plan in ('monthly','yearly')),
  subscription_end_date timestamptz,
  stripe_customer_id    text unique,
  stripe_subscription_id text unique,
  charity_id            uuid,
  charity_percentage    int not null default 10 check (charity_percentage between 10 and 100),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);
create policy "Admins can do everything on profiles"
  on public.profiles for all using (
    auth.jwt() ->> 'role' = 'service_role'
    or (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, charity_id, charity_percentage)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    (new.raw_user_meta_data->>'charity_id')::uuid,
    coalesce((new.raw_user_meta_data->>'charity_percentage')::int, 10)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─── CHARITIES ────────────────────────────────────────────
create table public.charities (
  id                   uuid primary key default uuid_generate_v4(),
  name                 text not null,
  description          text,
  logo_url             text,
  banner_url           text,
  website_url          text,
  is_featured          boolean not null default false,
  is_active            boolean not null default true,
  total_contributions  numeric not null default 0,
  upcoming_events      jsonb not null default '[]',
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

alter table public.charities enable row level security;
create policy "Anyone can read active charities"   on public.charities for select using (is_active = true);
create policy "Admins manage charities"            on public.charities for all using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- Seed charities
insert into public.charities (name, description, website_url, is_featured, is_active) values
  ('Macmillan Cancer Support', 'Macmillan Cancer Support improves the lives of people affected by cancer. We provide support, information, and care.', 'https://www.macmillan.org.uk', true, true),
  ('Age UK', 'Age UK is the UK''s largest charity dedicated to helping everyone make the most of later life.', 'https://www.ageuk.org.uk', false, true),
  ('Mind Mental Health', 'Mind provides advice and support to empower anyone experiencing a mental health problem.', 'https://www.mind.org.uk', false, true),
  ('British Heart Foundation', 'The British Heart Foundation funds research that helps prevent and treat heart and circulatory diseases.', 'https://www.bhf.org.uk', false, true),
  ('Alzheimer''s Society', 'Alzheimer''s Society is the UK''s leading dementia support and research charity.', 'https://www.alzheimers.org.uk', false, true),
  ('NSPCC', 'The NSPCC is the UK''s leading children''s charity, preventing abuse and helping those affected to recover.', 'https://www.nspcc.org.uk', false, true),
  ('Cancer Research UK', 'Cancer Research UK is the world''s largest independent cancer research charity.', 'https://www.cancerresearchuk.org', false, true),
  ('Shelter', 'Shelter helps millions of people every year struggling with bad housing or homelessness.', 'https://www.shelter.org.uk', false, true);

-- ─── SCORES ───────────────────────────────────────────────
create table public.scores (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  score        int not null check (score between 1 and 45),
  played_date  date not null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (user_id, played_date)
);

alter table public.scores enable row level security;
create policy "Users can manage own scores"
  on public.scores for all using (auth.uid() = user_id);
create policy "Admins can manage all scores"
  on public.scores for all using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

create index idx_scores_user_date on public.scores(user_id, played_date desc);

-- ─── DRAWS ────────────────────────────────────────────────
create table public.draws (
  id                   uuid primary key default uuid_generate_v4(),
  draw_month           date not null,
  status               text not null default 'draft'
                         check (status in ('draft','simulation','published')),
  draw_type            text not null default 'random'
                         check (draw_type in ('random','algorithmic')),
  drawn_numbers        int[] not null default '{}',
  jackpot_amount       numeric not null default 0,
  pool_4match          numeric not null default 0,
  pool_3match          numeric not null default 0,
  jackpot_rolled_over  boolean not null default false,
  simulation_results   jsonb,
  published_at         timestamptz,
  created_at           timestamptz not null default now()
);

alter table public.draws enable row level security;
create policy "Anyone can read published draws"
  on public.draws for select using (status = 'published');
create policy "Admins manage draws"
  on public.draws for all using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- ─── DRAW ENTRIES ─────────────────────────────────────────
create table public.draw_entries (
  id           uuid primary key default uuid_generate_v4(),
  draw_id      uuid not null references public.draws(id) on delete cascade,
  user_id      uuid not null references public.profiles(id) on delete cascade,
  user_numbers int[] not null default '{}',
  match_count  int not null default 0,
  is_winner    boolean not null default false,
  prize_tier   int check (prize_tier in (3,4,5)),
  prize_amount numeric not null default 0,
  created_at   timestamptz not null default now(),
  unique (draw_id, user_id)
);

alter table public.draw_entries enable row level security;
create policy "Users view own draw entries"
  on public.draw_entries for select using (auth.uid() = user_id);
create policy "Admins manage all draw entries"
  on public.draw_entries for all using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- ─── PRIZE POOL ───────────────────────────────────────────
create table public.prize_pools (
  id              uuid primary key default uuid_generate_v4(),
  draw_id         uuid not null references public.draws(id) on delete cascade,
  total_pool      numeric not null default 0,
  jackpot_pool    numeric not null default 0,
  pool_4match     numeric not null default 0,
  pool_3match     numeric not null default 0,
  carried_jackpot numeric not null default 0,
  calculated_at   timestamptz not null default now()
);

alter table public.prize_pools enable row level security;
create policy "Anyone reads prize pools" on public.prize_pools for select to authenticated using (true);

-- ─── WINNER VERIFICATIONS ─────────────────────────────────
create table public.winner_verifications (
  id             uuid primary key default uuid_generate_v4(),
  draw_entry_id  uuid not null references public.draw_entries(id) on delete cascade,
  user_id        uuid not null references public.profiles(id) on delete cascade,
  proof_url      text,
  status         text not null default 'pending'
                   check (status in ('pending','approved','rejected')),
  admin_notes    text,
  payout_status  text not null default 'pending'
                   check (payout_status in ('pending','paid')),
  submitted_at   timestamptz,
  reviewed_at    timestamptz,
  paid_at        timestamptz
);

alter table public.winner_verifications enable row level security;
create policy "Users manage own verifications"
  on public.winner_verifications for all using (auth.uid() = user_id);
create policy "Admins manage all verifications"
  on public.winner_verifications for all using ((auth.jwt() -> 'user_metadata' ->> 'role') = 'admin');

-- ─── DONATIONS ────────────────────────────────────────────
create table public.donations (
  id                      uuid primary key default uuid_generate_v4(),
  user_id                 uuid not null references public.profiles(id) on delete cascade,
  charity_id              uuid not null references public.charities(id),
  amount                  numeric not null check (amount >= 0),
  type                    text not null check (type in ('subscription_share','voluntary')),
  stripe_payment_intent_id text,
  created_at              timestamptz not null default now()
);

alter table public.donations enable row level security;
create policy "Users view own donations"
  on public.donations for select using (auth.uid() = user_id);
create policy "System inserts donations"
  on public.donations for insert with check (true);

-- ─── SUBSCRIPTION EVENTS ──────────────────────────────────
create table public.subscription_events (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid references public.profiles(id) on delete cascade,
  event_type      text not null check (event_type in ('created','renewed','cancelled','lapsed')),
  stripe_event_id text,
  plan            text,
  amount          numeric,
  created_at      timestamptz not null default now()
);

alter table public.subscription_events enable row level security;
create policy "Users view own sub events"
  on public.subscription_events for select using (auth.uid() = user_id);

-- ─── STORAGE BUCKET (winner proofs) ──────────────────────
insert into storage.buckets (id, name, public)
  values ('winner-proofs', 'winner-proofs', false)
  on conflict do nothing;

create policy "Winners upload own proof"
  on storage.objects for insert with check (
    bucket_id = 'winner-proofs' and auth.uid()::text = (storage.foldername(name))[1]
  );
create policy "Admins view all proofs"
  on storage.objects for select using (
    bucket_id = 'winner-proofs' and (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );
create policy "Users view own proof"
  on storage.objects for select using (
    bucket_id = 'winner-proofs' and auth.uid()::text = (storage.foldername(name))[1]
  );

-- ─── HELPER FUNCTION ──────────────────────────────────────
create or replace function increment(x numeric) returns numeric as $$
  select x;
$$ language sql immutable;
