import "server-only";
import { cache } from "react";
import { isSupabaseConfigured } from "./supabase/env";
import { publicClient } from "./supabase/public";
import type { Category, GalleryPhoto, ProductWithImages, Promotion, Settings, Video } from "./types";

// Public (visitor) reads. RLS guarantees only published / active rows come
// back, so drafts can never leak even if a filter here were wrong.

const EMPTY_SETTINGS: Settings = {
  id: 1, business_name: "", logo_path: null, phone: "", telegram_url: "", instagram_url: "", maps_url: "",
  address_uz: "", address_ru: "", hours_uz: "", hours_ru: "", hero_title_uz: "", hero_title_ru: "",
  hero_text_uz: "", hero_text_ru: "", hero_image_path: null, about_title_uz: "", about_title_ru: "",
  about_uz: "", about_ru: "", why_items: [], updated_at: "",
};

const PRODUCT_FIELDS =
  "id,name_uz,name_ru,description_uz,description_ru,category_id,price,is_published,is_featured,created_at,updated_at," +
  "product_images(id,product_id,path,thumb_path,width,height,sort_order)";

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
  return data ?? [];
});

/** Every published product with its images. The catalogue is a few hundred
 *  rows at most, so one query feeds instant client-side search and filters. */
export const getProducts = cache(async (): Promise<ProductWithImages[]> => {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await publicClient()
    .from("products")
    .select(PRODUCT_FIELDS)
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(2000);
  fail("products", error);
  return (data ?? []) as unknown as ProductWithImages[];
});

export const getFeaturedProducts = cache(async (limit = 8): Promise<ProductWithImages[]> => {
  if (!isSupabaseConfigured) return [];
  const client = publicClient();
  const { data, error } = await client
    .from("products")
    .select(PRODUCT_FIELDS)
    .eq("is_published", true)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);
  fail("featured", error);
  return (data ?? []) as unknown as ProductWithImages[];
});

export const getProduct = cache(async (id: string): Promise<ProductWithImages | null> => {
  if (!isSupabaseConfigured || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await publicClient()
    .from("products")
    .select(PRODUCT_FIELDS)
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle();
  fail("product", error);
  return (data as unknown as ProductWithImages) ?? null;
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
