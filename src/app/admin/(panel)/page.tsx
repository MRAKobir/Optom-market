import { Dashboard } from "@/components/admin/Dashboard";
import { requireAdmin } from "@/lib/admin/auth";
import { getUsage } from "@/lib/admin/usage";

export default async function AdminHome() {
  const { sb } = await requireAdmin();
  const head = { count: "exact", head: true } as const;
  const [products, published, categories, images, gallery, videos, recent, settings, usage] = await Promise.all([
    sb.from("products").select("id", head),
    sb.from("products").select("id", head).eq("is_published", true),
    sb.from("categories").select("id", head),
    sb.from("product_images").select("id", head),
    sb.from("gallery_photos").select("id", head),
    sb.from("videos").select("id", head),
    sb
      .from("products")
      .select("id,name_uz,name_ru,is_published,created_at,price,category_id,product_images(thumb_path,sort_order)")
      .order("created_at", { ascending: false })
      .limit(6),
    sb.from("website_settings").select("*").eq("id", 1).single(),
    getUsage(sb),
  ]);
  const s = settings.data;
  return (
    <Dashboard
      stats={{
        products: products.count ?? 0,
        published: published.count ?? 0,
        drafts: (products.count ?? 0) - (published.count ?? 0),
        categories: categories.count ?? 0,
        photos: (images.count ?? 0) + (gallery.count ?? 0),
        videos: videos.count ?? 0,
      }}
      recent={recent.data ?? []}
      usage={usage}
      checklist={{
        contacts: !!(s?.phone || s?.telegram_url) && !!(s?.address_uz || s?.address_ru || s?.maps_url),
        hours: !!(s?.hours_uz || s?.hours_ru),
        about: !!(s?.about_uz || s?.about_ru),
        hero: !!s?.hero_image_path,
        products: (published.count ?? 0) > 0,
      }}
    />
  );
}
