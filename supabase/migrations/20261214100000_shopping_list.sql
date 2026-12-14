-- Ortak alışveriş listesi: biri yazar, diğeri markette aldıklarını işaretler.

create table public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.households (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  -- Miktar ya da kısa not: "2 kg", "yağlı olmasın"
  note text check (note is null or char_length(note) <= 200),
  shop_category public.shop_category not null default 'diger',
  -- null: alınmadı
  checked_at timestamptz,
  checked_by uuid references auth.users (id) on delete set null,
  created_by uuid references auth.users (id) on delete set null,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index shopping_items_household_idx on public.shopping_items (household_id, checked_at);

create trigger shopping_items_audit
  before insert or update on public.shopping_items
  for each row execute function private.set_audit_fields();

-- "Kim aldı" bilgisi istemciden değil oturumdan gelir.
create or replace function private.set_checked_by()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.checked_at is null then
    new.checked_by := null;
  elsif tg_op = 'INSERT' or old.checked_at is null then
    new.checked_by := coalesce(auth.uid(), new.checked_by);
  else
    new.checked_by := old.checked_by;
  end if;
  return new;
end;
$$;

create trigger shopping_items_checked_by
  before insert or update on public.shopping_items
  for each row execute function private.set_checked_by();

-- Yetkiler ve RLS: yalnızca hane üyeleri
grant select, insert, update, delete on public.shopping_items to authenticated;

alter table public.shopping_items enable row level security;

create policy "Üyeler alışveriş listesini yönetir"
  on public.shopping_items for all to authenticated
  using ((select private.is_household_member(household_id)))
  with check ((select private.is_household_member(household_id)));

-- Diğer telefona anında düşsün
alter publication supabase_realtime add table public.shopping_items;
