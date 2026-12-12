-- Sofra · Faz 1 çekirdek şema
-- Tarihler `date` tipinde tutulur (saat dilimi kayması olmasın diye).
-- "Bugün" hesabı istemcide Europe/Istanbul'a göre yapılır.

-- Herkese açık API'de görünmeyen yardımcılar için ayrı şema.
create schema if not exists private;

-- ---------------------------------------------------------------------------
-- Enum'lar (arayüz etiketleri src/i18n/tr.ts içinde)
-- ---------------------------------------------------------------------------
create type public.course as enum (
  'corba', 'ana_yemek', 'yan_yemek', 'zeytinyagli', 'salata_meze', 'tatli', 'kahvaltilik', 'diger'
);

create type public.protein as enum (
  'kirmizi_et', 'kiyma', 'tavuk', 'balik', 'bakliyat', 'yumurta', 'sebze', 'hamur_isi', 'yok'
);

create type public.shop_category as enum (
  'manav', 'kasap_tavuk_balik', 'sut_sarkuteri', 'kuru_gida_bakliyat', 'firin', 'dondurulmus', 'diger'
);

create type public.member_role as enum ('planner', 'member');
create type public.entry_status as enum ('planned', 'cooked', 'skipped');
create type public.slot_flag_kind as enum ('eating_out', 'takeaway', 'guests');

-- ---------------------------------------------------------------------------
-- Ortak trigger: zaman damgaları ve kim değiştirdi
-- ---------------------------------------------------------------------------
create or replace function private.set_audit_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if tg_op = 'INSERT' then
    if uid is not null then
      new.created_by := uid;
      new.updated_by := uid;
    end if;
    new.created_at := now();
    new.updated_at := now();
  else
    new.created_by := old.created_by;
    new.created_at := old.created_at;
    new.updated_by := coalesce(uid, new.updated_by);
    new.updated_at := now();
  end if;
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Haneler ve üyeler
-- ---------------------------------------------------------------------------
create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  timezone text not null default 'Europe/Istanbul',
  week_starts_on smallint not null default 1 check (week_starts_on between 0 and 6),
  seeded_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.household_members (
  household_id uuid not null references public.households (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null check (length(trim(display_name)) > 0),
  role public.member_role not null default 'member',
  color text not null default '#B4441F' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  emoji text,
  created_at timestamptz not null default now(),
  primary key (household_id, user_id)
);

create index household_members_user_id_idx on public.household_members (user_id);

-- ---------------------------------------------------------------------------
-- Öğünler (Kahvaltı, Öğle, Akşam, Ara öğün; dönemsel Sahur/İftar eklenebilir)
-- ---------------------------------------------------------------------------
create table public.meal_slots (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  key text not null check (key ~ '^[a-z0-9_]+$'),
  label text not null check (length(trim(label)) > 0),
  sort_order integer not null default 0,
  default_time time,
  is_active boolean not null default true,
  unique (household_id, key),
  -- bileşik FK'ler için: bir öğün yalnızca kendi hanesinin kayıtlarına bağlanabilsin
  unique (id, household_id)
);

-- ---------------------------------------------------------------------------
-- Yemek kütüphanesi
-- ---------------------------------------------------------------------------
create table public.dishes (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  course public.course not null default 'diger',
  protein public.protein,
  tags text[] not null default '{}',
  prep_minutes integer check (prep_minutes >= 0),
  cook_minutes integer check (cook_minutes >= 0),
  default_servings integer not null default 4 check (default_servings > 0),
  recipe_notes text,
  recipe_url text check (recipe_url is null or recipe_url ~* '^https?://'),
  photo_path text,
  prep_ahead_text text,
  prep_ahead_hours integer check (prep_ahead_hours >= 0),
  is_favorite boolean not null default false,
  archived boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (household_id, name),
  unique (id, household_id)
);

create trigger dishes_audit
  before insert or update on public.dishes
  for each row execute function private.set_audit_fields();

create table public.dish_ingredients (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null,
  dish_id uuid not null,
  name text not null check (length(trim(name)) > 0),
  quantity numeric check (quantity is null or quantity > 0),
  unit text,
  shop_category public.shop_category not null default 'diger',
  is_estimate boolean not null default false,
  sort_order integer not null default 0,
  foreign key (dish_id, household_id) references public.dishes (id, household_id) on delete cascade
);

create index dish_ingredients_dish_id_idx on public.dish_ingredients (dish_id);

-- ---------------------------------------------------------------------------
-- Plan
-- ---------------------------------------------------------------------------
create table public.plan_entries (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  date date not null,
  slot_id uuid not null,
  dish_id uuid,
  free_text text,
  course public.course not null default 'diger',
  sort_order integer not null default 0,
  servings integer check (servings > 0),
  cook_user_id uuid,
  status public.entry_status not null default 'planned',
  leftover_of uuid references public.plan_entries (id) on delete set null,
  note text,
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Ya kütüphaneden bir yemek ya da serbest metin: ikisinden yalnızca biri.
  constraint plan_entries_dish_or_text check (
    (dish_id is not null) <> (nullif(trim(free_text), '') is not null)
  ),
  foreign key (slot_id, household_id) references public.meal_slots (id, household_id),
  foreign key (dish_id, household_id) references public.dishes (id, household_id),
  foreign key (household_id, cook_user_id)
    references public.household_members (household_id, user_id)
    on delete set null (cook_user_id)
);

create index plan_entries_household_date_idx on public.plan_entries (household_id, date);
create index plan_entries_dish_id_idx on public.plan_entries (dish_id) where dish_id is not null;
create index plan_entries_leftover_of_idx on public.plan_entries (leftover_of) where leftover_of is not null;

create trigger plan_entries_audit
  before insert or update on public.plan_entries
  for each row execute function private.set_audit_fields();

-- Dışarıda / Sipariş / Misafir rozetleri
create table public.slot_flags (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  date date not null,
  slot_id uuid not null,
  kind public.slot_flag_kind not null,
  guests_count integer check (guests_count > 0),
  note text,
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (household_id, date, slot_id, kind),
  foreign key (slot_id, household_id) references public.meal_slots (id, household_id)
);

create trigger slot_flags_audit
  before insert or update on public.slot_flags
  for each row execute function private.set_audit_fields();
