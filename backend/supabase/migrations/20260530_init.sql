create extension if not exists "pgcrypto";

create type public.user_role as enum ('client', 'admin');
create type public.job_status as enum ('diagnosing', 'parts_ordered', 'in_progress', 'ready', 'completed');
create type public.quote_status as enum ('pending', 'approved', 'refused');

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  role public.user_role not null default 'client',
  full_name text not null,
  phone text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles (id) on delete cascade,
  type text not null,
  model text not null,
  year integer not null check (year >= 1900),
  license_plate text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.job_cards (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  status public.job_status not null default 'diagnosing',
  total_cost numeric(10,2) not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.quotes (
  id uuid primary key default gen_random_uuid(),
  job_card_id uuid not null references public.job_cards (id) on delete cascade,
  description text not null,
  price numeric(10,2) not null check (price >= 0),
  status public.quote_status not null default 'pending',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.vehicles enable row level security;
alter table public.job_cards enable row level security;
alter table public.quotes enable row level security;

create policy "profiles_select_self_or_admin"
on public.profiles
for select
using (auth.uid() = id or exists (
  select 1 from public.profiles profile where profile.id = auth.uid() and profile.role = 'admin'
));

create policy "profiles_update_self_or_admin"
on public.profiles
for update
using (auth.uid() = id or exists (
  select 1 from public.profiles profile where profile.id = auth.uid() and profile.role = 'admin'
))
with check (auth.uid() = id or exists (
  select 1 from public.profiles profile where profile.id = auth.uid() and profile.role = 'admin'
));

create policy "vehicles_read_owner_or_admin"
on public.vehicles
for select
using (
  client_id = auth.uid() or exists (
    select 1 from public.profiles profile where profile.id = auth.uid() and profile.role = 'admin'
  )
);

create policy "vehicles_write_owner_or_admin"
on public.vehicles
for all
using (
  client_id = auth.uid() or exists (
    select 1 from public.profiles profile where profile.id = auth.uid() and profile.role = 'admin'
  )
)
with check (
  client_id = auth.uid() or exists (
    select 1 from public.profiles profile where profile.id = auth.uid() and profile.role = 'admin'
  )
);

create policy "job_cards_read_owner_or_admin"
on public.job_cards
for select
using (
  exists (
    select 1
    from public.vehicles vehicle
    left join public.profiles profile on profile.id = auth.uid()
    where vehicle.id = job_cards.vehicle_id
      and (vehicle.client_id = auth.uid() or profile.role = 'admin')
  )
);

create policy "job_cards_write_admin_only"
on public.job_cards
for all
using (
  exists (
    select 1 from public.profiles profile where profile.id = auth.uid() and profile.role = 'admin'
  )
)
with check (
  exists (
    select 1 from public.profiles profile where profile.id = auth.uid() and profile.role = 'admin'
  )
);

create policy "quotes_read_owner_or_admin"
on public.quotes
for select
using (
  exists (
    select 1
    from public.job_cards job
    join public.vehicles vehicle on vehicle.id = job.vehicle_id
    left join public.profiles profile on profile.id = auth.uid()
    where job.id = quotes.job_card_id
      and (vehicle.client_id = auth.uid() or profile.role = 'admin')
  )
);

create policy "quotes_write_owner_or_admin"
on public.quotes
for all
using (
  exists (
    select 1
    from public.job_cards job
    join public.vehicles vehicle on vehicle.id = job.vehicle_id
    left join public.profiles profile on profile.id = auth.uid()
    where job.id = quotes.job_card_id
      and (vehicle.client_id = auth.uid() or profile.role = 'admin')
  )
)
with check (
  exists (
    select 1
    from public.job_cards job
    join public.vehicles vehicle on vehicle.id = job.vehicle_id
    left join public.profiles profile on profile.id = auth.uid()
    where job.id = quotes.job_card_id
      and (vehicle.client_id = auth.uid() or profile.role = 'admin')
  )
);

alter publication supabase_realtime add table public.job_cards;
alter publication supabase_realtime add table public.quotes;
