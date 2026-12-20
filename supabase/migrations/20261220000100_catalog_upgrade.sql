-- Optom Market — catalogue upgrade.
-- Adds subcategories, homepage curation, manual availability, product videos,
-- the men's / women's departments and an admin-only storage usage report.
-- Additive only: no table or column is dropped and no product data is changed.

-- ───────────────────────────── subcategories ─────────────────────────────
-- One level: a department (parent_id null) can hold subcategories.
-- RESTRICT: a department with subcategories cannot be deleted by accident.

alter table public.categories
  add column if not exists parent_id uuid references public.categories (id) on delete restrict;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'categories_not_own_parent') then
    alter table public.categories add constraint categories_not_own_parent check (parent_id is null or parent_id <> id);
  end if;
end $$;

create index if not exists categories_parent_idx on public.categories (parent_id);

create or replace function public.categories_check_depth()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.parent_id is not null then
    if exists (select 1 from public.categories where id = new.parent_id and parent_id is not null) then
      raise exception 'subcategories can only be one level deep' using errcode = '23514';
    end if;
    if exists (select 1 from public.categories where parent_id = new.id) then
      raise exception 'a category with subcategories cannot become a subcategory' using errcode = '23514';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists categories_check_depth on public.categories;
create trigger categories_check_depth before insert or update of parent_id on public.categories
  for each row execute function public.categories_check_depth();

-- ───────────────────────────── products ─────────────────────────────

alter table public.products add column if not exists is_new boolean not null default false;
-- Chosen by the owner for the product's department section on the homepage.
alter table public.products add column if not exists show_on_home boolean not null default false;
alter table public.products add column if not exists home_order integer not null default 0;
-- Manual label only; there is no stock counting. 'hidden' = show no label.
alter table public.products add column if not exists availability text not null default 'available';
alter table public.products add column if not exists video_id uuid references public.videos (id) on delete set null;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'products_availability_check') then
    alter table public.products add constraint products_availability_check
      check (availability in ('available', 'out_of_stock', 'hidden'));
  end if;
end $$;

create index if not exists products_home_idx on public.products (is_published, show_on_home, home_order);
create index if not exists products_new_idx on public.products (is_published, is_new, created_at desc);
create index if not exists products_video_idx on public.products (video_id);

-- ───────────────────────────── departments ─────────────────────────────
-- Only rename the seeded electronics department if it is still the seed
-- (and the new slug is free); never touch departments the owner created.

update public.categories
   set slug = 'technical', name_uz = 'Texnika va maishiy texnika', name_ru = 'Техника и бытовая техника'
 where slug = 'electronics'
   and not exists (select 1 from public.categories where slug = 'technical');

insert into public.categories (slug, name_uz, name_ru, sort_order) values
  ('mens',   'Erkaklar uchun mahsulotlar', 'Товары для мужчин', 70),
  ('womens', 'Ayollar uchun mahsulotlar',  'Товары для женщин', 80)
on conflict (slug) do nothing;

update public.categories set sort_order = 90 where slug = 'other' and sort_order = 70;

-- ───────────────────────────── storage usage ─────────────────────────────
-- Lets the admin dashboard show how much of the plan's storage is used.
-- Administrators only; visitors get a permission error.

create or replace function public.media_usage()
returns table (bytes bigint, files bigint, db_bytes bigint)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  return query
    select coalesce(sum((o.metadata ->> 'size')::bigint), 0)::bigint,
           count(*)::bigint,
           pg_catalog.pg_database_size(pg_catalog.current_database())::bigint
      from storage.objects o
     where o.bucket_id = 'media';
end;
$$;

revoke all on function public.media_usage() from public, anon;
grant execute on function public.media_usage() to authenticated;
