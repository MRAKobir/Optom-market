"use server";

import { isSafePath } from "@/lib/media";
import { MEDIA_BUCKET } from "@/lib/supabase/env";
import { AVAILABILITY, type Availability } from "@/lib/types";
import { ActionError, asAdmin, bool, check, optionalUuid, price, removeFiles, text, uuid, writeOrder, one } from "../server";

export type ProductInput = {
  name_uz: string;
  name_ru: string;
  description_uz: string;
  description_ru: string;
  category_id: string | null;
  price: string;
  is_published: boolean;
  is_featured: boolean;
  is_new: boolean;
  show_on_home: boolean;
  availability: Availability;
  video_id: string | null;
};

export type NewImage = { path: string; thumb_path: string; width: number; height: number };

function clean(input: ProductInput) {
  const row = {
    name_uz: text(input.name_uz, 200),
    name_ru: text(input.name_ru, 200),
    description_uz: text(input.description_uz, 5000),
    description_ru: text(input.description_ru, 5000),
    category_id: optionalUuid(input.category_id),
    price: price(input.price),
    is_published: bool(input.is_published),
    is_featured: bool(input.is_featured),
    is_new: bool(input.is_new),
    show_on_home: bool(input.show_on_home),
    availability: AVAILABILITY.includes(input.availability) ? input.availability : "available",
    video_id: optionalUuid(input.video_id),
  };
  if (!row.name_uz && !row.name_ru) throw new ActionError("name");
  return row;
}

function cleanImage(img: NewImage, productId: string) {
  const prefix = `products/${productId}/`;
  if (!isSafePath(img.path, prefix) || !isSafePath(img.thumb_path, prefix)) throw new ActionError("invalid");
  const width = Math.round(Number(img.width));
  const height = Math.round(Number(img.height));
  if (!(width > 0 && height > 0 && width < 20000 && height < 20000)) throw new ActionError("invalid");
  return { path: img.path, thumb_path: img.thumb_path, width, height };
}

export async function saveProduct(id: string | null, input: ProductInput) {
  return asAdmin(async (sb) => {
    const row = clean(input);
    if (id) {
      const { error } = await sb.from("products").update(row).eq("id", uuid(id));
      check(error);
      return { id };
    }
    const data = one(await sb.from("products").insert(row).select("id").single());
    return { id: data.id as string };
  });
}

export async function setProductPublished(id: string, published: boolean) {
  return asAdmin(async (sb) => {
    const { error } = await sb.from("products").update({ is_published: bool(published) }).eq("id", uuid(id));
    check(error);
    return {};
  });
}

const FLAGS = ["is_featured", "is_new", "show_on_home"] as const;

/** Homepage curation: turns one flag on or off. A product added to a
 *  homepage row goes to the end of it. */
export async function setProductFlag(id: string, flag: (typeof FLAGS)[number], value: boolean) {
  return asAdmin(async (sb) => {
    if (!FLAGS.includes(flag)) throw new ActionError("invalid");
    const patch: Record<string, unknown> = { [flag]: bool(value) };
    if (value && flag !== "is_new") {
      const { data: last } = await sb.from("products").select("home_order").order("home_order", { ascending: false }).limit(1).maybeSingle();
      patch.home_order = (last?.home_order ?? 0) + 10;
    }
    check((await sb.from("products").update(patch).eq("id", uuid(id))).error);
    return {};
  });
}

/** Saves a homepage row's order (ids in display order). */
export async function reorderHome(ids: string[]) {
  return asAdmin(async (sb) => {
    if (!Array.isArray(ids) || ids.length > 200) throw new ActionError("invalid");
    const list = ids.map(uuid);
    const results = await Promise.all(list.map((id, i) => sb.from("products").update({ home_order: (i + 1) * 10 }).eq("id", id)));
    results.forEach((r) => check(r.error));
    return {};
  });
}

export async function deleteProduct(id: string) {
  return asAdmin(async (sb) => {
    const { data: images, error: e1 } = await sb.from("product_images").select("path,thumb_path").eq("product_id", uuid(id));
    check(e1);
    // Row first (images cascade), then files: a failed file delete can only
    // leave an unused file behind, never a broken product.
    const { error } = await sb.from("products").delete().eq("id", id);
    check(error);
    await removeFiles(sb, (images ?? []).flatMap((i) => [i.path, i.thumb_path]));
    return {};
  });
}

/** Copies a product as a draft, including its own copies of every photo
 *  (so deleting one product can never remove the other's files). */
export async function duplicateProduct(id: string, suffix: string) {
  return asAdmin(async (sb) => {
    const p = one(await sb.from("products").select("*, product_images(*)").eq("id", uuid(id)).single());
    const sfx = " " + text(suffix, 20);
    const copy = one(await sb
      .from("products")
      .insert({
        name_uz: p.name_uz ? (p.name_uz + sfx).slice(0, 200) : "",
        name_ru: p.name_ru ? (p.name_ru + sfx).slice(0, 200) : "",
        description_uz: p.description_uz,
        description_ru: p.description_ru,
        category_id: p.category_id,
        price: p.price,
        availability: p.availability,
        video_id: p.video_id,
        is_published: false,
        is_featured: false,
      })
      .select("id")
      .single());
    const storage = sb.storage.from(MEDIA_BUCKET);
    const rows = [];
    for (const img of (p.product_images ?? []) as (NewImage & { sort_order: number })[]) {
      const key = crypto.randomUUID();
      const path = `products/${copy.id}/${key}.webp`;
      const thumb = `products/${copy.id}/${key}-thumb.webp`;
      const [a, b] = await Promise.all([storage.copy(img.path, path), storage.copy(img.thumb_path, thumb)]);
      if (a.error || b.error) continue;
      rows.push({ product_id: copy.id, path, thumb_path: thumb, width: img.width, height: img.height, sort_order: img.sort_order });
    }
    if (rows.length) check((await sb.from("product_images").insert(rows)).error);
    return { id: copy.id as string };
  });
}

export async function addProductImages(productId: string, images: NewImage[]) {
  return asAdmin(async (sb) => {
    uuid(productId);
    if (!Array.isArray(images) || !images.length || images.length > 50) throw new ActionError("invalid");
    const clean = images.map((i) => cleanImage(i, productId));
    const { data: last } = await sb
      .from("product_images")
      .select("sort_order")
      .eq("product_id", productId)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    const start = (last?.sort_order ?? 0) + 10;
    const { data, error } = await sb
      .from("product_images")
      .insert(clean.map((c, i) => ({ ...c, product_id: productId, sort_order: start + i * 10 })))
      .select("*");
    check(error);
    return { images: data };
  });
}

export async function replaceProductImage(imageId: string, image: NewImage) {
  return asAdmin(async (sb) => {
    const old = one(await sb.from("product_images").select("*").eq("id", uuid(imageId)).single());
    const next = cleanImage(image, old.product_id);
    const data = one(await sb.from("product_images").update(next).eq("id", imageId).select("*").single());
    await removeFiles(sb, [old.path, old.thumb_path]);
    return { image: data };
  });
}

export async function deleteProductImage(imageId: string) {
  return asAdmin(async (sb) => {
    const old = one(await sb.from("product_images").delete().eq("id", uuid(imageId)).select("path,thumb_path").single());
    await removeFiles(sb, [old.path, old.thumb_path]);
    return {};
  });
}

/** ids in the new display order; the first becomes the main photo. */
export async function reorderProductImages(productId: string, ids: string[]) {
  return asAdmin(async (sb) => {
    uuid(productId);
    const { data, error } = await sb.from("product_images").select("id").eq("product_id", productId);
    check(error);
    const existing = new Set((data ?? []).map((r) => r.id));
    if (ids.length !== existing.size || !ids.every((id) => existing.has(id))) throw new ActionError("invalid");
    await writeOrder(sb, "product_images", ids);
    return {};
  });
}

/** Removes uploaded files that could not be registered (cleanup after a failure). */
export async function discardUploads(paths: string[]) {
  return asAdmin(async (sb) => {
    await removeFiles(sb, (paths ?? []).filter((p) => isSafePath(p)).slice(0, 100));
    return {};
  });
}
