-- Optom Market — Row Level Security and Storage policies.
--
-- Rule of thumb:
--   * visitors (anon) can read only what is published / active;
--   * administrators (rows in public.admin_users) can read and write everything;
--   * nobody can make themselves an administrator through the API.

alter table public.admin_users      enable row level security;
alter table public.categories       enable row level security;
alter table public.products         enable row level security;
alter table public.product_images   enable row level security;
alter table public.videos           enable row level security;
alter table public.gallery_photos   enable row level security;
alter table public.promotions       enable row level security;
alter table public.website_settings enable row level security;

-- Visitors never write. Removing the privileges as well as relying on RLS
-- means a policy mistake cannot open a write path for anon.
revoke insert, update, delete, truncate on all tables in schema public from anon;
-- admin_users is managed only from the SQL editor (postgres role).
revoke insert, update, delete, truncate on public.admin_users from authenticated;

-- admin_users: a signed-in user may see only their own row (used for the check).
drop policy if exists "admin_users: read own row" on public.admin_users;
create policy "admin_users: read own row" on public.admin_users
  for select to authenticated using (user_id = (select auth.uid()));

-- Generic pattern per content table.
-- categories
drop policy if exists "categories: public read active" on public.categories;
create policy "categories: public read active" on public.categories
  for select to anon, authenticated using (is_active or (select public.is_admin()));
drop policy if exists "categories: admin insert" on public.categories;
create policy "categories: admin insert" on public.categories
  for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "categories: admin update" on public.categories;
create policy "categories: admin update" on public.categories
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "categories: admin delete" on public.categories;
create policy "categories: admin delete" on public.categories
  for delete to authenticated using ((select public.is_admin()));

-- products
drop policy if exists "products: public read published" on public.products;
create policy "products: public read published" on public.products
  for select to anon, authenticated using (is_published or (select public.is_admin()));
drop policy if exists "products: admin insert" on public.products;
create policy "products: admin insert" on public.products
  for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "products: admin update" on public.products;
create policy "products: admin update" on public.products
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "products: admin delete" on public.products;
create policy "products: admin delete" on public.products
  for delete to authenticated using ((select public.is_admin()));

-- product_images: visible when the parent product is visible
drop policy if exists "product_images: public read" on public.product_images;
create policy "product_images: public read" on public.product_images
  for select to anon, authenticated using (
    (select public.is_admin())
    or exists (select 1 from public.products p where p.id = product_id and p.is_published)
  );
drop policy if exists "product_images: admin insert" on public.product_images;
create policy "product_images: admin insert" on public.product_images
  for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "product_images: admin update" on public.product_images;
create policy "product_images: admin update" on public.product_images
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "product_images: admin delete" on public.product_images;
create policy "product_images: admin delete" on public.product_images
  for delete to authenticated using ((select public.is_admin()));

-- videos
drop policy if exists "videos: public read published" on public.videos;
create policy "videos: public read published" on public.videos
  for select to anon, authenticated using (is_published or (select public.is_admin()));
drop policy if exists "videos: admin insert" on public.videos;
create policy "videos: admin insert" on public.videos
  for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "videos: admin update" on public.videos;
create policy "videos: admin update" on public.videos
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "videos: admin delete" on public.videos;
create policy "videos: admin delete" on public.videos
  for delete to authenticated using ((select public.is_admin()));

-- gallery_photos
drop policy if exists "gallery: public read published" on public.gallery_photos;
create policy "gallery: public read published" on public.gallery_photos
  for select to anon, authenticated using (is_published or (select public.is_admin()));
drop policy if exists "gallery: admin insert" on public.gallery_photos;
create policy "gallery: admin insert" on public.gallery_photos
  for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "gallery: admin update" on public.gallery_photos;
create policy "gallery: admin update" on public.gallery_photos
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "gallery: admin delete" on public.gallery_photos;
create policy "gallery: admin delete" on public.gallery_photos
  for delete to authenticated using ((select public.is_admin()));

-- promotions
drop policy if exists "promotions: public read published" on public.promotions;
create policy "promotions: public read published" on public.promotions
  for select to anon, authenticated using (is_published or (select public.is_admin()));
drop policy if exists "promotions: admin insert" on public.promotions;
create policy "promotions: admin insert" on public.promotions
  for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "promotions: admin update" on public.promotions;
create policy "promotions: admin update" on public.promotions
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "promotions: admin delete" on public.promotions;
create policy "promotions: admin delete" on public.promotions
  for delete to authenticated using ((select public.is_admin()));

-- website_settings: everyone reads the single row, only admins update it.
-- No insert/delete policy: the row is created by the seed migration.
drop policy if exists "settings: public read" on public.website_settings;
create policy "settings: public read" on public.website_settings
  for select to anon, authenticated using (true);
drop policy if exists "settings: admin update" on public.website_settings;
create policy "settings: admin update" on public.website_settings
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ───────────────────────────── Storage ─────────────────────────────
-- One public bucket. "Public" means files are readable by URL (needed for a
-- public website); listing, uploading, replacing and deleting are admin-only.
-- 50 MB per file is the Supabase Free plan maximum.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media', 'media', true, 52428800,
  array['image/jpeg','image/png','image/webp','image/avif','video/mp4','video/webm']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media: admin read" on storage.objects;
create policy "media: admin read" on storage.objects
  for select to authenticated using (bucket_id = 'media' and (select public.is_admin()));
drop policy if exists "media: admin insert" on storage.objects;
create policy "media: admin insert" on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and (select public.is_admin()));
drop policy if exists "media: admin update" on storage.objects;
create policy "media: admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));
drop policy if exists "media: admin delete" on storage.objects;
create policy "media: admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'media' and (select public.is_admin()));
