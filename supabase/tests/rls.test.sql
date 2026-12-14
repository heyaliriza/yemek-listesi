-- Sofra · RLS testleri (pnpm test:db)
-- Senaryo: A hanesinde Ayşe (planlayıcı) ve Ali; B hanesinde Zeynep; hiçbir haneye üye olmayan Yabancı.
begin;

create extension if not exists pgtap with schema extensions;

select plan(31);

-- ---------------------------------------------------------------------------
-- Kurulum (postgres rolüyle, RLS devre dışı)
-- ---------------------------------------------------------------------------
insert into auth.users (id, email, aud, role) values
  ('11111111-1111-1111-1111-111111111111', 'ayse@test.local', 'authenticated', 'authenticated'),
  ('22222222-2222-2222-2222-222222222222', 'ali@test.local', 'authenticated', 'authenticated'),
  ('33333333-3333-3333-3333-333333333333', 'yabanci@test.local', 'authenticated', 'authenticated'),
  ('44444444-4444-4444-4444-444444444444', 'zeynep@test.local', 'authenticated', 'authenticated');

insert into public.households (id, name) values
  ('aaaaaaaa-0000-0000-0000-00000000000a', 'A hanesi'),
  ('bbbbbbbb-0000-0000-0000-00000000000b', 'B hanesi');

insert into public.household_members (household_id, user_id, display_name, role) values
  ('aaaaaaaa-0000-0000-0000-00000000000a', '11111111-1111-1111-1111-111111111111', 'Ayşe', 'planner'),
  ('aaaaaaaa-0000-0000-0000-00000000000a', '22222222-2222-2222-2222-222222222222', 'Ali', 'member'),
  ('bbbbbbbb-0000-0000-0000-00000000000b', '44444444-4444-4444-4444-444444444444', 'Zeynep', 'planner');

insert into public.meal_slots (id, household_id, key, label, sort_order) values
  ('aaaaaaaa-1111-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-00000000000a', 'aksam', 'Akşam', 3),
  ('bbbbbbbb-1111-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-00000000000b', 'aksam', 'Akşam', 3);

insert into public.dishes (id, household_id, name, course, protein) values
  ('aaaaaaaa-2222-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-00000000000a', 'Kuru fasulye', 'ana_yemek', 'bakliyat'),
  ('bbbbbbbb-2222-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-00000000000b', 'Mercimek çorbası', 'corba', 'bakliyat');

insert into public.dish_ingredients (household_id, dish_id, name, shop_category) values
  ('aaaaaaaa-0000-0000-0000-00000000000a', 'aaaaaaaa-2222-0000-0000-000000000001', 'Kuru fasulye', 'kuru_gida_bakliyat');

insert into public.plan_entries (household_id, date, slot_id, dish_id, course) values
  ('aaaaaaaa-0000-0000-0000-00000000000a', '2026-12-11', 'aaaaaaaa-1111-0000-0000-000000000001',
   'aaaaaaaa-2222-0000-0000-000000000001', 'ana_yemek');

insert into public.slot_flags (household_id, date, slot_id, kind, guests_count) values
  ('aaaaaaaa-0000-0000-0000-00000000000a', '2026-12-12', 'aaaaaaaa-1111-0000-0000-000000000001', 'guests', 4);

insert into public.shopping_items (id, household_id, name, shop_category) values
  ('aaaaaaaa-3333-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-00000000000a', 'Süt', 'sut_sarkuteri');

insert into public.freezer_items (household_id, name, portions, dish_id) values
  ('aaaaaaaa-0000-0000-0000-00000000000a', 'Kuru fasulye', 2, 'aaaaaaaa-2222-0000-0000-000000000001');

-- Yardımcılar (işlem sonunda geri alınır)
create schema tests;
grant usage on schema tests to anon, authenticated;

-- public şemasındaki tüm tablolarda görünen toplam satır sayısı (yeni tablolar otomatik dahil)
create function tests.visible_rows() returns bigint language plpgsql as $$
declare
  t record;
  n bigint;
  total bigint := 0;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('select count(*) from public.%I', t.tablename) into n;
    total := total + n;
  end loop;
  return total;
end;
$$;

-- anon rolünün okuyabildiği tablo ve görünümler (beklenen: hiçbiri).
-- pg_catalog kullanılır: information_schema yetkisi olmayan rolden nesneleri gizler.
create function tests.anon_readable_tables() returns text[] language plpgsql as $$
declare
  t record;
  readable text[] := '{}';
begin
  for t in
    select tablename from pg_tables where schemaname = 'public'
    union all
    select viewname from pg_views where schemaname = 'public'
  loop
    begin
      execute format('select 1 from public.%I limit 1', t.tablename);
      readable := readable || t.tablename::text;
    exception when insufficient_privilege then
      null;
    end;
  end loop;
  return readable;
end;
$$;

grant execute on all functions in schema tests to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Yapısal kontroller
-- ---------------------------------------------------------------------------
select is(
  (select count(*)::int from pg_tables where schemaname = 'public' and not rowsecurity),
  0,
  'public şemasındaki her tabloda RLS açık'
);

select is(
  (select count(*)::int from information_schema.role_table_grants
   where grantee = 'anon' and table_schema = 'public'),
  0,
  'anon rolüne hiçbir tabloda yetki verilmemiş'
);

-- ---------------------------------------------------------------------------
-- anon (giriş yapmamış)
-- ---------------------------------------------------------------------------
set local role anon;
set local request.jwt.claims = '{"role":"anon"}';

select is(tests.anon_readable_tables(), '{}'::text[], 'anon hiçbir tabloyu okuyamaz');

select throws_ok(
  $$ select private.is_household_member('aaaaaaaa-0000-0000-0000-00000000000a') $$,
  '42501',
  null,
  'anon yardımcı fonksiyonu çağıramaz'
);

-- ---------------------------------------------------------------------------
-- Yabancı: giriş yapmış ama hiçbir haneye üye değil
-- ---------------------------------------------------------------------------
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub":"33333333-3333-3333-3333-333333333333","role":"authenticated"}';

select is(tests.visible_rows(), 0::bigint, 'Üçüncü kullanıcı hiçbir tablodan veri göremez');

select is((select count(*)::int from public.dish_usage), 0, 'Üçüncü kullanıcı kullanım istatistiklerini göremez');

select throws_ok(
  $$ insert into public.plan_entries (household_id, date, slot_id, free_text)
     values ('aaaaaaaa-0000-0000-0000-00000000000a', '2026-12-13', 'aaaaaaaa-1111-0000-0000-000000000001', 'Sızma') $$,
  '42501',
  null,
  'Üçüncü kullanıcı başka hanenin planına yazamaz'
);

select results_eq(
  $$ with u as (update public.plan_entries set note = 'sızma' returning 1) select count(*)::int from u $$,
  $$ values (0) $$,
  'Üçüncü kullanıcı hiçbir plan satırını güncelleyemez'
);

select throws_ok(
  $$ insert into public.shopping_items (household_id, name)
     values ('aaaaaaaa-0000-0000-0000-00000000000a', 'Sızma') $$,
  '42501',
  null,
  'Üçüncü kullanıcı başka hanenin alışveriş listesine yazamaz'
);

select throws_ok(
  $$ insert into public.freezer_items (household_id, name)
     values ('aaaaaaaa-0000-0000-0000-00000000000a', 'Sızma') $$,
  '42501',
  null,
  'Üçüncü kullanıcı başka hanenin dondurucu listesine yazamaz'
);

select results_eq(
  $$ with d as (delete from public.dishes returning 1) select count(*)::int from d $$,
  $$ values (0) $$,
  'Üçüncü kullanıcı hiçbir yemeği silemez'
);

-- ---------------------------------------------------------------------------
-- B hanesinin üyesi Zeynep: yalnızca kendi hanesini görür
-- ---------------------------------------------------------------------------
set local request.jwt.claims = '{"sub":"44444444-4444-4444-4444-444444444444","role":"authenticated"}';

select is(
  (select count(*)::int from public.plan_entries where household_id = 'aaaaaaaa-0000-0000-0000-00000000000a'),
  0,
  'Başka hanenin üyesi A hanesinin planını göremez'
);

select is(
  (select count(*)::int from public.dish_usage where household_id = 'aaaaaaaa-0000-0000-0000-00000000000a'),
  0,
  'Başka hanenin üyesi A hanesinin istatistiklerini göremez'
);

select is(
  (select count(*)::int from public.shopping_items where household_id = 'aaaaaaaa-0000-0000-0000-00000000000a'),
  0,
  'Başka hanenin üyesi A hanesinin alışveriş listesini göremez'
);

select is(
  (select count(*)::int from public.freezer_items where household_id = 'aaaaaaaa-0000-0000-0000-00000000000a'),
  0,
  'Başka hanenin üyesi A hanesinin dondurucusunu göremez'
);

select results_eq(
  $$ with u as (
       update public.households set shop_order = '{manav}'
       where id = 'aaaaaaaa-0000-0000-0000-00000000000a' returning 1
     ) select count(*)::int from u $$,
  $$ values (0) $$,
  'Başka hanenin üyesi A hanesinin reyon sırasını değiştiremez'
);

select throws_ok(
  $$ insert into public.freezer_items (household_id, name, dish_id)
     values ('bbbbbbbb-0000-0000-0000-00000000000b', 'Fasulye', 'aaaaaaaa-2222-0000-0000-000000000001') $$,
  '23503',
  null,
  'Dondurucudaki ürün başka hanenin yemeğine bağlanamaz'
);

-- households + 1 üye + 1 öğün + 1 yemek
select is(tests.visible_rows(), 4::bigint, 'B hanesinin üyesi yalnızca kendi hanesinin satırlarını görür');

select throws_ok(
  $$ insert into public.plan_entries (household_id, date, slot_id, dish_id)
     values ('bbbbbbbb-0000-0000-0000-00000000000b', '2026-12-13', 'bbbbbbbb-1111-0000-0000-000000000001',
             'aaaaaaaa-2222-0000-0000-000000000001') $$,
  '23503',
  null,
  'Kendi hanesindeki plana başka hanenin yemeği bağlanamaz'
);

-- ---------------------------------------------------------------------------
-- A hanesinin üyeleri
-- ---------------------------------------------------------------------------
set local request.jwt.claims = '{"sub":"11111111-1111-1111-1111-111111111111","role":"authenticated"}';

-- 1 hane + 2 üye + 1 öğün + 1 yemek + 1 malzeme + 1 plan + 1 rozet + 1 alışveriş + 1 dondurucu
select is(tests.visible_rows(), 10::bigint, 'Planlayıcı kendi hanesinin tüm satırlarını görür');

select is(
  (select times_made from public.dish_usage where dish_id = 'aaaaaaaa-2222-0000-0000-000000000001'),
  1,
  'Üye kendi hanesinin kullanım istatistiğini görür'
);

select lives_ok(
  $$ insert into public.plan_entries (household_id, date, slot_id, free_text, created_by)
     values ('aaaaaaaa-0000-0000-0000-00000000000a', '2026-12-13', 'aaaaaaaa-1111-0000-0000-000000000001',
             'Menemen', '22222222-2222-2222-2222-222222222222') $$,
  'Planlayıcı plana yemek ekleyebilir'
);

select is(
  (select created_by from public.plan_entries where free_text = 'Menemen'),
  '11111111-1111-1111-1111-111111111111'::uuid,
  'created_by istemciden taklit edilemez, oturumdaki kullanıcı yazılır'
);

select throws_ok(
  $$ insert into public.plan_entries (household_id, date, slot_id) values
     ('aaaaaaaa-0000-0000-0000-00000000000a', '2026-12-13', 'aaaaaaaa-1111-0000-0000-000000000001') $$,
  '23514',
  null,
  'Plan satırında yemek ya da serbest metinden biri dolu olmalı'
);

set local request.jwt.claims = '{"sub":"22222222-2222-2222-2222-222222222222","role":"authenticated"}';

select lives_ok(
  $$ update public.household_members set display_name = 'Ali Bey', emoji = '🧔'
     where user_id = '22222222-2222-2222-2222-222222222222' $$,
  'Üye kendi görünen adını ve emojisini değiştirebilir'
);

select throws_ok(
  $$ update public.household_members set role = 'planner'
     where user_id = '22222222-2222-2222-2222-222222222222' $$,
  '42501',
  null,
  'Üye kendi rolünü değiştiremez'
);

select results_eq(
  $$ with u as (
       update public.household_members set display_name = 'Değişti'
       where user_id = '11111111-1111-1111-1111-111111111111' returning 1
     ) select count(*)::int from u $$,
  $$ values (0) $$,
  'Üye başkasının profilini değiştiremez'
);

select lives_ok(
  $$ update public.shopping_items set checked_at = now(), checked_by = '11111111-1111-1111-1111-111111111111'
     where id = 'aaaaaaaa-3333-0000-0000-000000000001' $$,
  'Üye alışveriş listesindeki ürünü alındı olarak işaretleyebilir'
);

select is(
  (select checked_by from public.shopping_items where id = 'aaaaaaaa-3333-0000-0000-000000000001'),
  '22222222-2222-2222-2222-222222222222'::uuid,
  '"Kim aldı" istemciden taklit edilemez, oturumdaki kullanıcı yazılır'
);

select lives_ok(
  $$ update public.households set shop_order = '{firin,manav}'
     where id = 'aaaaaaaa-0000-0000-0000-00000000000a' $$,
  'Üye hanenin reyon sırasını değiştirebilir'
);

select throws_ok(
  $$ update public.households set name = 'Değişti'
     where id = 'aaaaaaaa-0000-0000-0000-00000000000a' $$,
  '42501',
  null,
  'Üye hanenin adını ve diğer ayarlarını değiştiremez'
);

select * from finish();
rollback;
