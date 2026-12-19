-- Optom Market — initial schema.
-- Safe to run on an empty project. Uses IF NOT EXISTS where practical and
-- never drops data.

-- ───────────────────────────── helpers ─────────────────────────────

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ───────────────────────────── admins ─────────────────────────────
-- A user is an administrator only if their auth user id is listed here.
-- Rows are added manually (SQL editor), never from the app.

create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ───────────────────────────── categories ─────────────────────────────

create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique
              check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  name_uz     text not null check (char_length(btrim(name_uz)) between 1 and 120),
  name_ru     text not null check (char_length(btrim(name_ru)) between 1 and 120),
  image_path  text check (image_path is null or char_length(image_path) <= 300),
  sort_order  integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists categories_active_order_idx on public.categories (is_active, sort_order);

-- ───────────────────────────── products ─────────────────────────────

create table if not exists public.products (
  id             uuid primary key default gen_random_uuid(),
  name_uz        text not null default '' check (char_length(name_uz) <= 200),
  name_ru        text not null default '' check (char_length(name_ru) <= 200),
  description_uz text not null default '' check (char_length(description_uz) <= 5000),
  description_ru text not null default '' check (char_length(description_ru) <= 5000),
  -- RESTRICT: a category with products cannot be deleted until its products
  -- are moved elsewhere (the admin panel does this explicitly).
  category_id    uuid references public.categories (id) on delete restrict,
  price          numeric(14, 2) check (price is null or (price >= 0 and price < 1e12)),
  is_published   boolean not null default false,
  is_featured    boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint products_has_name check (btrim(name_uz) <> '' or btrim(name_ru) <> '')
);
create index if not exists products_published_created_idx on public.products (is_published, created_at desc);
create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_featured_idx on public.products (is_featured) where is_featured;

create table if not exists public.product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products (id) on delete cascade,
  path        text not null unique check (char_length(path) <= 300),
  thumb_path  text not null check (char_length(thumb_path) <= 300),
  width       integer not null check (width > 0),
  height      integer not null check (height > 0),
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists product_images_product_order_idx on public.product_images (product_id, sort_order);

-- ───────────────────────────── videos ─────────────────────────────
-- A video is either a file in Storage (video_path) or, later, an external
-- URL on a dedicated video host (external_url). The app supports both.

create table if not exists public.videos (
  id             uuid primary key default gen_random_uuid(),
  title_uz       text not null default '' check (char_length(title_uz) <= 200),
  title_ru       text not null default '' check (char_length(title_ru) <= 200),
  description_uz text not null default '' check (char_length(description_uz) <= 2000),
  description_ru text not null default '' check (char_length(description_ru) <= 2000),
  video_path     text check (video_path is null or char_length(video_path) <= 300),
  external_url   text check (external_url is null or external_url ~ '^https://'),
  mime_type      text check (mime_type is null or mime_type in ('video/mp4', 'video/webm')),
  size_bytes     bigint check (size_bytes is null or size_bytes >= 0),
  poster_path    text check (poster_path is null or char_length(poster_path) <= 300),
  is_published   boolean not null default false,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint videos_has_source check (video_path is not null or external_url is not null),
  constraint videos_has_title check (btrim(title_uz) <> '' or btrim(title_ru) <> '')
);
create index if not exists videos_published_order_idx on public.videos (is_published, sort_order);

-- ───────────────────────────── market photographs ─────────────────────────────

create table if not exists public.gallery_photos (
  id          uuid primary key default gen_random_uuid(),
  path        text not null unique check (char_length(path) <= 300),
  thumb_path  text not null check (char_length(thumb_path) <= 300),
  width       integer not null check (width > 0),
  height      integer not null check (height > 0),
  caption_uz  text not null default '' check (char_length(caption_uz) <= 300),
  caption_ru  text not null default '' check (char_length(caption_ru) <= 300),
  is_published boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists gallery_photos_published_order_idx on public.gallery_photos (is_published, sort_order);

-- ───────────────────────────── promotions ─────────────────────────────
-- The first published, in-date promotion is the homepage banner; all of
-- them are listed on /promotions. Nothing is seeded: promotions are only
-- what the owner enters.

create table if not exists public.promotions (
  id          uuid primary key default gen_random_uuid(),
  title_uz    text not null default '' check (char_length(title_uz) <= 200),
  title_ru    text not null default '' check (char_length(title_ru) <= 200),
  text_uz     text not null default '' check (char_length(text_uz) <= 2000),
  text_ru     text not null default '' check (char_length(text_ru) <= 2000),
  image_path  text check (image_path is null or char_length(image_path) <= 300),
  category_id uuid references public.categories (id) on delete set null,
  starts_on   date,
  ends_on     date,
  is_published boolean not null default false,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint promotions_has_title check (btrim(title_uz) <> '' or btrim(title_ru) <> ''),
  constraint promotions_dates check (starts_on is null or ends_on is null or starts_on <= ends_on)
);
create index if not exists promotions_published_order_idx on public.promotions (is_published, sort_order);

-- ───────────────────────────── website settings ─────────────────────────────
-- Exactly one row (id = 1). Empty strings mean "not provided" and the
-- public site hides that item rather than showing a placeholder.

create table if not exists public.website_settings (
  id              smallint primary key default 1 check (id = 1),
  business_name   text not null default '' check (char_length(business_name) <= 120),
  logo_path       text check (logo_path is null or char_length(logo_path) <= 300),
  phone           text not null default '' check (phone = '' or phone ~ '^\+?[0-9 ()-]{5,25}$'),
  telegram_url    text not null default '' check (telegram_url = '' or telegram_url ~ '^https://(t\.me|telegram\.me)/'),
  instagram_url   text not null default '' check (instagram_url = '' or instagram_url ~ '^https://(www\.)?instagram\.com/'),
  maps_url        text not null default '' check (maps_url = '' or maps_url ~ '^https://'),
  address_uz      text not null default '' check (char_length(address_uz) <= 300),
  address_ru      text not null default '' check (char_length(address_ru) <= 300),
  hours_uz        text not null default '' check (char_length(hours_uz) <= 300),
  hours_ru        text not null default '' check (char_length(hours_ru) <= 300),
  hero_title_uz   text not null default '' check (char_length(hero_title_uz) <= 160),
  hero_title_ru   text not null default '' check (char_length(hero_title_ru) <= 160),
  hero_text_uz    text not null default '' check (char_length(hero_text_uz) <= 600),
  hero_text_ru    text not null default '' check (char_length(hero_text_ru) <= 600),
  hero_image_path text check (hero_image_path is null or char_length(hero_image_path) <= 300),
  about_title_uz  text not null default '' check (char_length(about_title_uz) <= 160),
  about_title_ru  text not null default '' check (char_length(about_title_ru) <= 160),
  about_uz        text not null default '' check (char_length(about_uz) <= 6000),
  about_ru        text not null default '' check (char_length(about_ru) <= 6000),
  -- [{ "title_uz", "title_ru", "text_uz", "text_ru" }], at most 6, owner-verified only.
  why_items       jsonb not null default '[]'::jsonb
                  check (jsonb_typeof(why_items) = 'array' and jsonb_array_length(why_items) <= 6),
  updated_at      timestamptz not null default now()
);

-- ───────────────────────────── triggers ─────────────────────────────

do $$
declare t text;
begin
  foreach t in array array['categories','products','videos','gallery_photos','promotions','website_settings'] loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I
                    for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
