-- Departments added after launch: "Qurilish mollari" (construction goods) and
-- the children's department "Bolalar uchun mahsulotlar", placed after the
-- women's department. Additive and safe to run again.
insert into public.categories (slug, name_uz, name_ru, sort_order, is_active) values
  ('kids',             'Bolalar uchun mahsulotlar', 'Товары для детей',        82, true),
  ('qurilish-mollari', 'Qurilish mollari',          'Строительные материалы',  85, true)
on conflict (slug) do nothing;
