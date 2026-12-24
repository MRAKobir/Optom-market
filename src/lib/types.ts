import type { Locale } from "./i18n";

export type Category = {
  id: string;
  slug: string;
  name_uz: string;
  name_ru: string;
  image_path: string | null;
  parent_id: string | null;
  /** Optional department phone; '' means the main shop phone. */
  phone: string;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductImage = {
  id: string;
  product_id: string;
  path: string;
  thumb_path: string;
  width: number;
  height: number;
  sort_order: number;
};

export type Product = {
  id: string;
  name_uz: string;
  name_ru: string;
  description_uz: string;
  description_ru: string;
  category_id: string | null;
  price: number | null;
  is_published: boolean;
  is_featured: boolean;
  is_new: boolean;
  show_on_home: boolean;
  home_order: number;
  availability: Availability;
  video_id: string | null;
  created_at: string;
  updated_at: string;
};

export const AVAILABILITY = ["available", "out_of_stock", "hidden"] as const;
export type Availability = (typeof AVAILABILITY)[number];

export type ProductWithImages = Product & { product_images: ProductImage[] };

export type Video = {
  id: string;
  title_uz: string;
  title_ru: string;
  description_uz: string;
  description_ru: string;
  video_path: string | null;
  external_url: string | null;
  mime_type: string | null;
  size_bytes: number | null;
  poster_path: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type GalleryPhoto = {
  id: string;
  path: string;
  thumb_path: string;
  width: number;
  height: number;
  caption_uz: string;
  caption_ru: string;
  is_published: boolean;
  sort_order: number;
  created_at: string;
};

export type Promotion = {
  id: string;
  title_uz: string;
  title_ru: string;
  text_uz: string;
  text_ru: string;
  image_path: string | null;
  category_id: string | null;
  starts_on: string | null;
  ends_on: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type WhyItem = { title_uz: string; title_ru: string; text_uz: string; text_ru: string };

export type Settings = {
  id: number;
  business_name: string;
  logo_path: string | null;
  phone: string;
  telegram_url: string;
  instagram_url: string;
  maps_url: string;
  address_uz: string;
  address_ru: string;
  hours_uz: string;
  hours_ru: string;
  hero_title_uz: string;
  hero_title_ru: string;
  hero_text_uz: string;
  hero_text_ru: string;
  hero_image_path: string | null;
  market1_image_path: string | null;
  market2_image_path: string | null;
  about_title_uz: string;
  about_title_ru: string;
  about_uz: string;
  about_ru: string;
  why_items: WhyItem[];
  updated_at: string;
};

/** Pick the field for the active locale, falling back to the other language. */
export function loc<T extends object>(row: T, field: string, locale: Locale): string {
  const r = row as Record<string, unknown>;
  const primary = r[`${field}_${locale}`];
  if (typeof primary === "string" && primary.trim()) return primary;
  const other = r[`${field}_${locale === "uz" ? "ru" : "uz"}`];
  return typeof other === "string" ? other : "";
}

export function mainImage(p: ProductWithImages): ProductImage | undefined {
  return [...p.product_images].sort((a, b) => a.sort_order - b.sort_order)[0];
}

/** Top-level departments in display order. */
export function departments(all: Category[]) {
  return all.filter((c) => !c.parent_id);
}

/** Subcategories of a department, in display order. */
export function subcategories(all: Category[], parentId: string) {
  return all.filter((c) => c.parent_id === parentId);
}

/** The department a category belongs to (itself when it is a department). */
export function departmentOf(all: Category[], id: string | null) {
  const c = all.find((x) => x.id === id);
  if (!c) return undefined;
  return c.parent_id ? all.find((x) => x.id === c.parent_id) : c;
}

/** Ids of a department and all of its subcategories. */
export function categoryTree(all: Category[], id: string) {
  return [id, ...subcategories(all, id).map((c) => c.id)];
}
