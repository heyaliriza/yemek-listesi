-- Sofra · Yemek kullanım istatistikleri
-- "son yapılma: 12 gün önce", "Son kullanılanlar" ve "Bu öğün için sık seçilenler" için.
-- Ham plan satırlarını telefona taşımak yerine (Supabase istek başına 1000 satır döndürür)
-- yemek + öğün başına özet döner. "Bugün" Europe/Istanbul'a göredir.
-- security_invoker sayesinde plan_entries tablosunun RLS kuralları aynen geçerli.

create view public.dish_usage
with (security_invoker = true)
as
select
  e.household_id,
  e.dish_id,
  e.slot_id,
  count(distinct e.date) filter (
    where e.date <= (now() at time zone 'Europe/Istanbul')::date
  )::integer as times_made,
  max(e.date) filter (
    where e.date <= (now() at time zone 'Europe/Istanbul')::date
  ) as last_made,
  count(*)::integer as times_planned,
  max(e.created_at) as last_planned_at
from public.plan_entries e
where e.dish_id is not null
  and e.status <> 'skipped'
  and e.leftover_of is null -- "dünden kalan" ikinci kez sayılmasın
group by e.household_id, e.dish_id, e.slot_id;

revoke all on public.dish_usage from anon, authenticated;
grant select on public.dish_usage to authenticated;
