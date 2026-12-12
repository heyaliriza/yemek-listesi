-- Sofra · Erişim kuralları
-- Asıl güvenlik burada: kullanıcı yalnızca üyesi olduğu hanenin verisini görür ve yazar.
-- `anon` rolüne hiçbir tabloda izin yok.

-- ---------------------------------------------------------------------------
-- Yardımcı fonksiyon (API'de görünmeyen private şemada)
-- ---------------------------------------------------------------------------
create or replace function private.is_household_member(hid uuid)
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.household_members m
    where m.household_id = hid
      and m.user_id = (select auth.uid())
  );
$$;

revoke all on schema private from public, anon;
grant usage on schema private to authenticated;
revoke execute on all functions in schema private from public, anon, authenticated;
grant execute on function private.is_household_member(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- Tablo yetkileri: önce her şeyi geri al, sonra yalnızca gerekeni ver
-- ---------------------------------------------------------------------------
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon;
revoke all on all functions in schema public from anon;

-- İleride açılacak tablolar da anon'a otomatik açılmasın.
alter default privileges for role postgres in schema public revoke all on tables from anon;
alter default privileges for role postgres in schema public revoke all on sequences from anon;
alter default privileges for role postgres in schema public revoke all on functions from anon;

grant select on public.households to authenticated;

grant select on public.household_members to authenticated;
-- Kişi yalnızca kendi profil alanlarını değiştirebilir (rol ve hane değiştirilemez).
grant update (display_name, color, emoji) on public.household_members to authenticated;

grant select, insert, update, delete on public.meal_slots to authenticated;
grant select, insert, update, delete on public.dishes to authenticated;
grant select, insert, update, delete on public.dish_ingredients to authenticated;
grant select, insert, update, delete on public.plan_entries to authenticated;
grant select, insert, update, delete on public.slot_flags to authenticated;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.households enable row level security;
alter table public.household_members enable row level security;
alter table public.meal_slots enable row level security;
alter table public.dishes enable row level security;
alter table public.dish_ingredients enable row level security;
alter table public.plan_entries enable row level security;
alter table public.slot_flags enable row level security;

create policy "Üyeler hanelerini görür"
  on public.households for select to authenticated
  using ((select private.is_household_member(id)));

create policy "Üyeler hane üyelerini görür"
  on public.household_members for select to authenticated
  using ((select private.is_household_member(household_id)));

create policy "Kişi kendi profilini günceller"
  on public.household_members for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Üyeler öğünleri yönetir"
  on public.meal_slots for all to authenticated
  using ((select private.is_household_member(household_id)))
  with check ((select private.is_household_member(household_id)));

create policy "Üyeler yemekleri yönetir"
  on public.dishes for all to authenticated
  using ((select private.is_household_member(household_id)))
  with check ((select private.is_household_member(household_id)));

create policy "Üyeler malzemeleri yönetir"
  on public.dish_ingredients for all to authenticated
  using ((select private.is_household_member(household_id)))
  with check ((select private.is_household_member(household_id)));

create policy "Üyeler planı yönetir"
  on public.plan_entries for all to authenticated
  using ((select private.is_household_member(household_id)))
  with check ((select private.is_household_member(household_id)));

create policy "Üyeler öğün rozetlerini yönetir"
  on public.slot_flags for all to authenticated
  using ((select private.is_household_member(household_id)))
  with check ((select private.is_household_member(household_id)));
