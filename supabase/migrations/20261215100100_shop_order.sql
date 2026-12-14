-- Marketteki reyon sırası hane ayarıdır: iki telefonda da aynı sırayla listelenir.
-- null: uygulamadaki varsayılan sıra.
alter table public.households
  add column shop_order public.shop_category[]
  check (shop_order is null or cardinality(shop_order) <= 20);

-- Üyeler yalnızca bu ayarı değiştirebilir (ad, saat dilimi vb. değişmez).
grant update (shop_order) on public.households to authenticated;

create policy "Üyeler reyon sırasını değiştirir"
  on public.households for update to authenticated
  using ((select private.is_household_member(id)))
  with check ((select private.is_household_member(id)));
