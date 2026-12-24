import "server-only";
import { cache } from "react";
import { isSupabaseConfigured } from "./supabase/env";
import { SHOW_AVAILABILITY, SHOW_PRICES } from "./features";
import { publicClient } from "./supabase/public";
import type { Category, GalleryPhoto, ProductWithImages, Promotion, Settings, Video } from "./types";

export type ProductFull = ProductWithImages & { video: Video | null };

// Public (visitor) reads. RLS guarantees only published / active rows come
// back, so drafts can never leak even if a filter here were wrong.

const EMPTY_SETTINGS: Settings = {
  id: 1, business_name: "", logo_path: null, phone: "", telegram_url: "", instagram_url: "", maps_url: "",
  address_uz: "", address_ru: "", hours_uz: "", hours_ru: "", hero_title_uz: "", hero_title_ru: "",
  hero_text_uz: "", hero_text_ru: "", hero_image_path: null, market1_image_path: null, market2_image_path: null, about_title_uz: "", about_title_ru: "",
  about_uz: "", about_ru: "", why_items: [], updated_at: "",
};

const BASE_FIELDS =
  "id,name_uz,name_ru,description_uz,description_ru,category_id,price,is_published,is_featured,is_new,show_on_home," +
  "home_order,availability,video_id,created_at,updated_at";
const IMAGE_FIELDS = "product_images(id,product_id,path,thumb_path,width,height,sort_order)";

/** Switched-off details are dropped here, so they never reach the visitor's browser. */
function forVisitors<T extends ProductWithImages>(p: T): T {
  return { ...p, price: SHOW_PRICES ? p.price : null, availability: SHOW_AVAILABILITY ? p.availability : "hidden" };
}

function fail(where: string, error: { message: string } | null) {
  if (error) throw new Error(`${where}: ${error.message}`);
}

export const getSettings = cache(async (): Promise<Settings> => {
  if (!isSupabaseConfigured) return EMPTY_SETTINGS;
  const { data, error } = await publicClient().from("website_settings").select("*").eq("id", 1).maybeSingle();
  fail("settings", error);
  return { ...EMPTY_SETTINGS, ...(data ?? {}), why_items: Array.isArray(data?.why_items) ? data.why_items : [] };
});

export const getCategories = cache(async (): Promise<Category[]> => {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await publicClient()
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order")
    .order("name_uz");
  fail("categories", error);
  const rows = (data ?? []) as Category[];
  const active = new Set(rows.map((c) => c.id));
  return rows.filter((c) => !c.parent_id || active.has(c.parent_id));
});

/** Every published product with only its main photo (lists never need
 *  more). The catalogue is a few hundred rows, so one cached query feeds
 *  the homepage sections and instant client-side search / filters. */
export const getProducts = cache(async (): Promise<ProductWithImages[]> => {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await publicClient()
    .from("products")
    .select(`${BASE_FIELDS},${IMAGE_FIELDS}`)
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .order("sort_order", { referencedTable: "product_images" })
    .limit(1, { referencedTable: "product_images" })
    .limit(3000);
  fail("products", error);
  return ((data ?? []) as unknown as ProductWithImages[]).map(forVisitors);
});

/** One published product with every photo and its linked (published) video. */
export const getProduct = cache(async (id: string): Promise<ProductFull | null> => {
  if (!isSupabaseConfigured || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return null;
  const { data, error } = await publicClient()
    .from("products")
    .select(`${BASE_FIELDS},${IMAGE_FIELDS},video:videos(*)`)
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle();
  fail("product", error);
  return data ? forVisitors(data as unknown as ProductFull) : null;
});

export const getVideos = cache(async (): Promise<Video[]> => {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await publicClient()
    .from("videos")
    .select("*")
    .eq("is_published", true)
    .order("sort_order")
    .order("created_at", { ascending: false });
  fail("videos", error);
  return data ?? [];
});

export const getGallery = cache(async (): Promise<GalleryPhoto[]> => {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await publicClient()
    .from("gallery_photos")
    .select("*")
    .eq("is_published", true)
    .order("sort_order")
    .order("created_at", { ascending: false });
  fail("gallery", error);
  return data ?? [];
});

/** Published promotions that have not ended (date in Tashkent time). */
export const getPromotions = cache(async (): Promise<Promotion[]> => {
  if (!isSupabaseConfigured) return [];
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent" }).format(new Date());
  const { data, error } = await publicClient()
    .from("promotions")
    .select("*")
    .eq("is_published", true)
    .or(`ends_on.is.null,ends_on.gte.${today}`)
    .or(`starts_on.is.null,starts_on.lte.${today}`)
    .order("sort_order")
    .order("created_at", { ascending: false });
  fail("promotions", error);
  return data ?? [];
});
