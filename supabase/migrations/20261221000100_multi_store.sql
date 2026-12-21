-- Optom Market — multi-store support.
-- The owner runs two markets (Optom Market: general goods, and Qurilish
-- mollari: construction materials). Every catalogue table now belongs to a
-- store, so the two keep fully separate departments, products, photos,
-- videos, promotions and site settings while sharing one admin login and
-- one database. Additive only: existing Optom Market data is kept and
-- assigned to the "optom-market" store; no table, column or row is deleted,
-- and the currently deployed app keeps working before and after this runs.

-- ───────────────────────────── stores ─────────────────────────────

create table if not exists public.stores (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique
              check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  name_uz     text not null check (char_length(btrim(name_uz)) between 1 and 120),
  name_ru     text not null check (char_length(btrim(name_ru)) between 1 and 120),
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists stores_active_order_idx on public.stores (is_active, sort_order);

drop trigger if exists set_updated_at on public.stores;
create trigger set_updated_at before update on public.stores
  for each row execute function public.set_updated_at();

insert into public.stores (slug, name_uz, name_ru, sort_order) values
  ('optom-market', 'Optom Market', 'Optom Market', 10),
  ('qurilish-mollari', 'Qurilish mollari', 'Строительные товары', 20)
on conflict (slug) do nothing;

alter table public.stores enable row level security;
drop policy if exists "stores: public read active" on public.stores;
create policy "stores: public read active" on public.stores
  for select to anon, authenticated using (is_active or (select public.is_admin()));
drop policy if exists "stores: admin write" on public.stores;
create policy "stores: admin write" on public.stores
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
revoke insert, update, delete, truncate on public.stores from anon;

-- Rows inserted without a store (older app versions) belong to Optom Market.
create or replace function public.default_store_id()
returns uuid
language sql
stable
set search_path = ''
as $$
  select id from public.stores where slug = 'optom-market';
$$;

-- ───────────────────────────── backfill ─────────────────────────────

do $$
declare optom_id uuid;
begin
  select id into optom_id from public.stores where slug = 'optom-market';

  -- categories
  alter table public.categories add column if not exists store_id uuid references public.stores (id) on delete restrict;
  update public.categories set store_id = optom_id where store_id is null;
  alter table public.categories alter column store_id set not null;
  alter table public.categories alter column store_id set default public.default_store_id();

  -- products
  alter table public.products add column if not exists store_id uuid references public.stores (id) on delete restrict;
  update public.products set store_id = optom_id where store_id is null;
  alter table public.products alter column store_id set not null;
  alter table public.products alter column store_id set default public.default_store_id();

  -- videos
  alter table public.videos add column if not exists store_id uuid references public.stores (id) on delete restrict;
  update public.videos set store_id = optom_id where store_id is null;
  alter table public.videos alter column store_id set not null;
  alter table public.videos alter column store_id set default public.default_store_id();

  -- gallery_photos
  alter table public.gallery_photos add column if not exists store_id uuid references public.stores (id) on delete restrict;
  update public.gallery_photos set store_id = optom_id where store_id is null;
  alter table public.gallery_photos alter column store_id set not null;
  alter table public.gallery_photos alter column store_id set default public.default_store_id();

  -- promotions
  alter table public.promotions add column if not exists store_id uuid references public.stores (id) on delete restrict;
  update public.promotions set store_id = optom_id where store_id is null;
  alter table public.promotions alter column store_id set not null;
  alter table public.promotions alter column store_id set default public.default_store_id();
end $$;

create index if not exists categories_store_idx on public.categories (store_id);
create index if not exists products_store_idx on public.products (store_id);
create index if not exists videos_store_idx on public.videos (store_id);
create index if not exists gallery_photos_store_idx on public.gallery_photos (store_id);
create index if not exists promotions_store_idx on public.promotions (store_id);

-- categories.slug was globally unique; a second store needs its own
-- "mens", "other", etc. so uniqueness moves to (store_id, slug).
alter table public.categories drop constraint if exists categories_slug_key;
create unique index if not exists categories_store_slug_idx on public.categories (store_id, slug);

-- A subcategory's parent must belong to the same store (defence in depth;
-- the admin panel already only offers departments from the current store).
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
    if exists (select 1 from public.categories where id = new.parent_id and store_id <> new.store_id) then
      raise exception 'a subcategory must belong to its parent''s store' using errcode = '23514';
    end if;
  end if;
  return new;
end;
$$;

-- ───────────────────────────── website settings ─────────────────────────────
-- Was a single row (id = 1); now one row per store, keyed by store_id.
-- The old id column is kept (1 on Optom Market's row, empty on others) so
-- app versions that still read "id = 1" keep working; it can be removed later.

alter table public.website_settings add column if not exists store_id uuid references public.stores (id) on delete cascade;
update public.website_settings
   set store_id = (select id from public.stores where slug = 'optom-market')
 where store_id is null;
alter table public.website_settings alter column store_id set not null;
alter table public.website_settings alter column store_id set default public.default_store_id();

do $$
begin
  if exists (select 1 from pg_constraint where conrelid = 'public.website_settings'::regclass
             and contype = 'p' and conname = 'website_settings_pkey'
             and pg_get_constraintdef(oid) like '%(id)%') then
    alter table public.website_settings drop constraint website_settings_pkey;
    alter table public.website_settings add primary key (store_id);
  end if;
end $$;
alter table public.website_settings alter column id drop not null;
alter table public.website_settings alter column id drop default;
create unique index if not exists website_settings_legacy_id_idx on public.website_settings (id) where id is not null;

insert into public.website_settings (store_id, id, business_name)
select id, null, name_uz from public.stores where slug = 'qurilish-mollari'
on conflict (store_id) do nothing;

-- ───────────────────────────── RLS: new store_id columns ─────────────────────────────
-- No policy changes needed: existing policies gate on is_published / is_active /
-- is_admin() only, and every query the app sends already filters by store_id.
