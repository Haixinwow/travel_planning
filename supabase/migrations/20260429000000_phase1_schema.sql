-- Phase 1 schema: trips, cities, items.
-- RLS is permissive in Phase 1 (no auth yet). Tightened in Phase 2.

create extension if not exists "pgcrypto";

create table if not exists public.trips (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,
  name          text not null,
  start_date    date not null,
  end_date      date not null,
  password_hash text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists public.cities (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references public.trips(id) on delete cascade,
  name        text not null,
  start_date  date not null,
  end_date    date not null,
  sort_order  integer not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists cities_trip_idx on public.cities(trip_id, sort_order);

create table if not exists public.items (
  id            uuid primary key default gen_random_uuid(),
  trip_id       uuid not null references public.trips(id) on delete cascade,
  city_id       uuid references public.cities(id) on delete set null,
  type          text not null check (type in ('activity','lodging','transit')),
  name          text not null,
  date          date,
  start_time    time,
  end_time      time,
  lat           double precision,
  lng           double precision,
  address       text,
  cost          numeric(10,2),
  currency      text not null default 'CNY',
  booked        boolean not null default false,
  booking_ref   text,
  notes         text,
  transit_mode  text check (transit_mode in ('train','flight','bus','car','taxi','metro','walk','other')),
  from_city_id  uuid references public.cities(id) on delete set null,
  to_city_id    uuid references public.cities(id) on delete set null,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists items_trip_date_idx on public.items(trip_id, date, start_time);
create index if not exists items_trip_city_date_idx on public.items(trip_id, city_id, date);

-- Updated_at trigger
create or replace function public.touch_updated_at() returns trigger as $$
begin new.updated_at := now(); return new; end $$ language plpgsql;

drop trigger if exists trips_touch on public.trips;
create trigger trips_touch before update on public.trips
  for each row execute function public.touch_updated_at();

drop trigger if exists cities_touch on public.cities;
create trigger cities_touch before update on public.cities
  for each row execute function public.touch_updated_at();

drop trigger if exists items_touch on public.items;
create trigger items_touch before update on public.items
  for each row execute function public.touch_updated_at();

-- Phase 1 RLS: permissive. Phase 2 will replace these with token-based policies.
alter table public.trips   enable row level security;
alter table public.cities  enable row level security;
alter table public.items   enable row level security;

create policy "phase1_open_trips"  on public.trips   for all using (true) with check (true);
create policy "phase1_open_cities" on public.cities  for all using (true) with check (true);
create policy "phase1_open_items"  on public.items   for all using (true) with check (true);
