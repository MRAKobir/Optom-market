-- Optom Market — starting content.
-- Only structural content is seeded: the seven agreed categories and an
-- empty settings row. No contact details, prices, products, promotions or
-- claims are invented; the owner enters those in the admin panel.

insert into public.categories (slug, name_uz, name_ru, sort_order) values
  ('electronics', 'Elektronika va aksessuarlar', 'Электроника и аксессуары', 10),
  ('kitchen',     'Oshxona',                     'Кухня',                    20),
  ('bathroom',    'Hammom',                      'Ванная',                   30),
  ('household',   'Uy-ro''zg''or buyumlari',      'Товары для дома',          40),
  ('cleaning',    'Tozalash vositalari',         'Чистящие средства',        50),
  ('tools',       'Asboblar va xo''jalik mollari','Инструменты и хозтовары',  60),
  ('other',       'Boshqa mahsulotlar',          'Другие товары',            70)
on conflict (slug) do nothing;

insert into public.website_settings (id, business_name)
values (1, 'Optom Market')
on conflict (id) do nothing;
