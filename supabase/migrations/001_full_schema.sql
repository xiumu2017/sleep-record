-- =============================================
-- Sleep Record Database Schema
-- Run this in Supabase SQL Editor
-- =============================================

-- 1. Profiles table (extends auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  timezone text default 'Asia/Shanghai',
  sleep_goal_hours numeric(3,1) default 8.0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id)
  values (new.id);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Sleep Records table
create table public.sleep_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  sleep_date date not null,
  sleep_time timestamptz not null,
  wake_time timestamptz not null,
  duration_minutes int not null,
  quality_rating smallint not null check (quality_rating between 1 and 5),
  energy_level smallint not null check (energy_level between 1 and 5),
  mood text not null check (mood in ('great','good','neutral','bad','terrible')),
  had_dream boolean default false,
  dream_notes text,
  notes text,
  sleep_score smallint default 0 check (sleep_score between 0 and 100),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, sleep_date)
);

create index idx_sleep_records_user_date on public.sleep_records(user_id, sleep_date desc);

alter table public.sleep_records enable row level security;

create policy "Users can view own records"
  on public.sleep_records for select using (auth.uid() = user_id);
create policy "Users can insert own records"
  on public.sleep_records for insert with check (auth.uid() = user_id);
create policy "Users can update own records"
  on public.sleep_records for update using (auth.uid() = user_id);
create policy "Users can delete own records"
  on public.sleep_records for delete using (auth.uid() = user_id);

-- 3. Naps table
create table public.naps (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references public.sleep_records(id) on delete cascade,
  start_time timestamptz not null,
  end_time timestamptz not null,
  duration_minutes int not null,
  created_at timestamptz default now()
);

alter table public.naps enable row level security;

create policy "Users can view own naps"
  on public.naps for select using (
    exists (select 1 from public.sleep_records where id = naps.record_id and user_id = auth.uid())
  );
create policy "Users can insert own naps"
  on public.naps for insert with check (
    exists (select 1 from public.sleep_records where id = naps.record_id and user_id = auth.uid())
  );
create policy "Users can delete own naps"
  on public.naps for delete using (
    exists (select 1 from public.sleep_records where id = naps.record_id and user_id = auth.uid())
  );

-- 4. Pre-sleep Activities table
create table public.pre_sleep_activities (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references public.sleep_records(id) on delete cascade,
  activity_type text not null check (activity_type in (
    'phone','exercise','reading','meditation','screen_tv',
    'caffeine','alcohol','heavy_meal','shower','music','other'
  )),
  duration_minutes int,
  created_at timestamptz default now()
);

alter table public.pre_sleep_activities enable row level security;

create policy "Users can view own activities"
  on public.pre_sleep_activities for select using (
    exists (select 1 from public.sleep_records where id = pre_sleep_activities.record_id and user_id = auth.uid())
  );
create policy "Users can insert own activities"
  on public.pre_sleep_activities for insert with check (
    exists (select 1 from public.sleep_records where id = pre_sleep_activities.record_id and user_id = auth.uid())
  );
create policy "Users can delete own activities"
  on public.pre_sleep_activities for delete using (
    exists (select 1 from public.sleep_records where id = pre_sleep_activities.record_id and user_id = auth.uid())
  );

-- 5. Auto-update updated_at trigger
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at
  before update on public.profiles
  for each row execute function public.update_updated_at();

create trigger set_updated_at
  before update on public.sleep_records
  for each row execute function public.update_updated_at();
