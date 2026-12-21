-- Optional per-department phone. When set on a department (top-level
-- category), that department's product pages show it instead of the main
-- shop phone, and the contact page lists it as an extra row. Additive only:
-- existing rows get '' and behave exactly as before. Writes stay admin-only
-- through the existing categories RLS policies.
alter table public.categories
  add column if not exists phone text not null default ''
  check (char_length(phone) <= 25);
