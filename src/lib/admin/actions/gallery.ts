"use server";

import { isSafePath } from "@/lib/media";
import { ActionError, asAdmin, bool, check, moveRow, removeFiles, text, uuid } from "../server";

type NewPhoto = { path: string; thumb_path: string; width: number; height: number };

export async function addGalleryPhotos(photos: NewPhoto[]) {
  return asAdmin(async (sb) => {
    if (!Array.isArray(photos) || !photos.length || photos.length > 50) throw new ActionError("invalid");
    const rows = photos.map((p) => {
      const width = Math.round(Number(p.width));
      const height = Math.round(Number(p.height));
      if (!isSafePath(p.path, "gallery/") || !isSafePath(p.thumb_path, "gallery/") || !(width > 0 && height > 0)) {
        throw new ActionError("invalid");
      }
      return { path: p.path, thumb_path: p.thumb_path, width, height };
    });
    // New photos go to the top of the gallery.
    const { data: first } = await sb.from("gallery_photos").select("sort_order").order("sort_order").limit(1).maybeSingle();
    const start = (first?.sort_order ?? 0) - rows.length * 10;
    const { data, error } = await sb
      .from("gallery_photos")
      .insert(rows.map((r, i) => ({ ...r, sort_order: start + i * 10 })))
      .select("*");
    check(error);
    return { photos: data };
  });
}

export async function updateGalleryPhoto(id: string, input: { caption_uz: string; caption_ru: string; is_published: boolean }) {
  return asAdmin(async (sb) => {
    const row = { caption_uz: text(input.caption_uz, 300), caption_ru: text(input.caption_ru, 300), is_published: bool(input.is_published) };
    check((await sb.from("gallery_photos").update(row).eq("id", uuid(id))).error);
    return {};
  });
}

export async function moveGalleryPhoto(id: string, dir: -1 | 1) {
  return asAdmin(async (sb) => {
    await moveRow(sb, "gallery_photos", uuid(id), dir === -1 ? -1 : 1);
    return {};
  });
}

export async function deleteGalleryPhoto(id: string) {
  return asAdmin(async (sb) => {
    const { data, error } = await sb.from("gallery_photos").delete().eq("id", uuid(id)).select("path,thumb_path").single();
    check(error);
    // If this photo was the homepage image, the homepage falls back to the default.
    check((await sb.from("website_settings").update({ hero_image_path: null }).eq("id", 1).eq("hero_image_path", data.path)).error);
    await removeFiles(sb, [data.path, data.thumb_path]);
    return {};
  });
}

/** Uses a gallery photo as the homepage image (the file is shared, not copied). */
export async function setHeroFromGallery(id: string) {
  return asAdmin(async (sb) => {
    const { data, error } = await sb.from("gallery_photos").select("path").eq("id", uuid(id)).single();
    check(error);
    const { data: s } = await sb.from("website_settings").select("hero_image_path").eq("id", 1).single();
    check((await sb.from("website_settings").update({ hero_image_path: data.path }).eq("id", 1)).error);
    // Remove the previous hero file only if it was a standalone upload.
    if (s?.hero_image_path?.startsWith("site/")) await removeFiles(sb, [s.hero_image_path]);
    return {};
  });
}
