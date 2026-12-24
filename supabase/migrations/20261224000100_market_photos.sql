-- The two shopfront photos at the top of the homepage. Empty means the
-- photos shipped with the site are shown. Additive and safe to run again.
alter table public.website_settings
  add column if not exists market1_image_path text check (market1_image_path is null or char_length(market1_image_path) <= 300),
  add column if not exists market2_image_path text check (market2_image_path is null or char_length(market2_image_path) <= 300);
