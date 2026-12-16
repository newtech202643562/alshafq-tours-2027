-- الشفق للسياحة — مخطط قاعدة البيانات (Supabase / Postgres)
-- نفّذ هذا الملف أولًا في SQL Editor ثم rls.sql ثم seed.sql.

create extension if not exists "pgcrypto";

-- ---------- updated_at trigger
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------- destinations
create table if not exists public.destinations (
  slug        text primary key,
  name        text not null check (char_length(name) between 2 and 80),
  image       text,
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------- tours
create table if not exists public.tours (
  slug          text primary key,
  title         text not null check (char_length(title) between 3 and 160),
  destination   text references public.destinations(slug) on delete set null,
  country       text not null,
  city          text,
  days          smallint check (days is null or days between 1 and 60),
  nights        smallint check (nights is null or nights between 0 and 60),
  price_from    numeric(10,2) not null check (price_from > 0),
  currency      char(3) not null default 'SAR',
  price_unit    text,
  image         text,
  summary       text,
  source_url    text,
  published     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists tours_destination_idx on public.tours (destination);
create index if not exists tours_price_idx on public.tours (price_from);
create index if not exists tours_published_idx on public.tours (published) where published;

-- ---------- tour_dates
create table if not exists public.tour_dates (
  id          bigserial primary key,
  tour_slug   text not null references public.tours(slug) on delete cascade,
  starts_on   date not null,
  nights      smallint check (nights is null or nights between 0 and 60),
  seats       smallint not null default 0 check (seats between 0 and 200),
  price       numeric(10,2) check (price is null or price > 0),
  note        text,
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (tour_slug, starts_on)
);

create index if not exists tour_dates_tour_idx on public.tour_dates (tour_slug, starts_on);
create index if not exists tour_dates_start_idx on public.tour_dates (starts_on) where published;

-- ---------- bookings
create table if not exists public.bookings (
  id             bigserial primary key,
  reference      text not null unique
                 default ('SHF-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  tour_slug      text references public.tours(slug) on delete set null,
  tour_title     text not null check (char_length(tour_title) between 2 and 200),
  travel_month   text check (travel_month is null or char_length(travel_month) <= 20),
  party_adults   smallint not null default 1 check (party_adults between 1 and 30),
  party_children smallint not null default 0 check (party_children between 0 and 20),
  party_infants  smallint not null default 0 check (party_infants between 0 and 10),
  travel_date    date,
  consent        boolean not null default true check (consent),
  contact_name   text not null check (char_length(contact_name) between 3 and 80),
  contact_phone  text not null check (contact_phone ~ '^(\+?966|0)?5[0-9]{8}$'),
  contact_email  text check (contact_email is null or contact_email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]{2,}$'),
  contact_method text not null default 'whatsapp' check (contact_method in ('whatsapp', 'call', 'email')),
  notes          text check (notes is null or char_length(notes) <= 500),
  status         text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'confirmed', 'cancelled')),
  source         text not null default 'web-2027',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists bookings_created_idx on public.bookings (created_at desc);
create index if not exists bookings_status_idx on public.bookings (status);
create index if not exists bookings_tour_idx on public.bookings (tour_slug);
create index if not exists bookings_email_idx on public.bookings (lower(contact_email));

-- ---------- enquiries (تواصل / شكاوى)
create table if not exists public.enquiries (
  id          bigserial primary key,
  reference   text not null unique
              default ('ENQ-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))),
  kind        text not null default 'general' check (kind in ('general', 'complaint', 'booking')),
  name        text not null check (char_length(name) between 3 and 80),
  phone       text check (phone is null or phone ~ '^(\+?966|0)?5[0-9]{8}$'),
  email       text check (email is null or email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]{2,}$'),
  booking_ref text,
  message     text not null check (char_length(message) between 10 and 2000),
  status      text not null default 'new' check (status in ('new', 'open', 'closed')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists enquiries_created_idx on public.enquiries (created_at desc);

-- ---------- triggers
drop trigger if exists trg_destinations_touch on public.destinations;
create trigger trg_destinations_touch before update on public.destinations
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_tours_touch on public.tours;
create trigger trg_tours_touch before update on public.tours
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_tour_dates_touch on public.tour_dates;
create trigger trg_tour_dates_touch before update on public.tour_dates
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_bookings_touch on public.bookings;
create trigger trg_bookings_touch before update on public.bookings
  for each row execute function public.touch_updated_at();

drop trigger if exists trg_enquiries_touch on public.enquiries;
create trigger trg_enquiries_touch before update on public.enquiries
  for each row execute function public.touch_updated_at();
