-- Yemekten sonra kısa not: "tuzu az geldi", "bir dahakine çift yap".
-- Plan notundan (note: "acı az olsun") ayrı tutulur; yemek sayfasındaki geçmişte görünür.
alter table public.plan_entries
  add column review text check (review is null or char_length(review) <= 300);
