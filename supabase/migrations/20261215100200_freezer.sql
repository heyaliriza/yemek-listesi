-- Dondurucuda ne var: köfte, mantı, çorba... Ne zaman konduğu ve kaç porsiyon kaldığı.

create table public.freezer_items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  portions integer check (portions is null or portions between 1 and 99),
  note text check (note is null or char_length(note) <= 200),
  frozen_on date not null default current_date,
  -- Kütüphanedeki yemekse bağlanır; planlarken "dondurucuda var" diye gösterilir.
  dish_id uuid,
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (dish_id, household_id) references public.dishes (id, household_id) on delete set null (dish_id)
);

create index freezer_items_household_idx on public.freezer_items (household_id, frozen_on);
create index freezer_items_dish_idx on public.freezer_items (dish_id) where dish_id is not null;

create trigger freezer_items_audit
  before insert or update on public.freezer_items
  for each row execute function private.set_audit_fields();

grant select, insert, update, delete on public.freezer_items to authenticated;

alter table public.freezer_items enable row level security;

create policy "Üyeler dondurucu listesini yönetir"
  on public.freezer_items for all to authenticated
  using ((select private.is_household_member(household_id)))
  with check ((select private.is_household_member(household_id)));

alter publication supabase_realtime add table public.freezer_items;
