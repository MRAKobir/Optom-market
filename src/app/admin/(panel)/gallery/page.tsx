import { GalleryManager } from "@/components/admin/GalleryManager";
import { requireAdmin } from "@/lib/admin/auth";
import type { GalleryPhoto } from "@/lib/types";

export default async function AdminGallery() {
  const { sb } = await requireAdmin();
  const [{ data, error }, { data: s }] = await Promise.all([
    sb.from("gallery_photos").select("*").order("sort_order").order("created_at", { ascending: false }),
    sb.from("website_settings").select("hero_image_path").eq("id", 1).maybeSingle(),
  ]);
  if (error) throw new Error(error.message);
  return <GalleryManager photos={(data ?? []) as GalleryPhoto[]} hero={s?.hero_image_path ?? null} />;
}
