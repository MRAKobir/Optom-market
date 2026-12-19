"use server";

import { isSafePath } from "@/lib/media";
import { ActionError, asAdmin, bool, check, moveRow, optionalUuid, removeFiles, text, uuid } from "../server";

export type CategoryInput = { name_uz: string; name_ru: string; slug: string; is_active: boolean; image_path: string | null };

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export async function saveCategory(id: string | null, input: CategoryInput) {
  return asAdmin(async (sb) => {
    const row = {
      name_uz: text(input.name_uz, 120),
      name_ru: text(input.name_ru, 120),
      slug: text(input.slug, 60).toLowerCase(),
      is_active: bool(input.is_active),
      image_path: input.image_path ? input.image_path : null,
    };
    if (!row.name_uz || !row.name_ru) throw new ActionError("names");
    if (!SLUG.test(row.slug)) throw new ActionError("slug");
    if (row.image_path && !isSafePath(row.image_path, "categories/")) throw new ActionError("invalid");

    if (id) {
      const { data: old, error: e0 } = await sb.from("categories").select("image_path").eq("id", uuid(id)).single();
      check(e0);
      const { error } = await sb.from("categories").update(row).eq("id", id);
      check(error);
      if (old.image_path && old.image_path !== row.image_path) await removeFiles(sb, [old.image_path]);
      return { id };
    }
    const { data: last } = await sb.from("categories").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
    const { data, error } = await sb
      .from("categories")
      .insert({ ...row, sort_order: (last?.sort_order ?? 0) + 10 })
      .select("id")
      .single();
    check(error);
    return { id: data.id as string };
  });
}

export async function setCategoryActive(id: string, active: boolean) {
  return asAdmin(async (sb) => {
    check((await sb.from("categories").update({ is_active: bool(active) }).eq("id", uuid(id))).error);
    return {};
  });
}

export async function moveCategory(id: string, dir: -1 | 1) {
  return asAdmin(async (sb) => {
    await moveRow(sb, "categories", uuid(id), dir === -1 ? -1 : 1);
    return {};
  });
}

/**
 * Safe delete: products are never deleted with their category. If the
 * category has products, the caller must choose where they go — another
 * category, or "none" (explicit null). The foreign key (ON DELETE RESTRICT)
 * also blocks deleting a category that still has products.
 */
export async function deleteCategory(id: string, moveTo: string | null | undefined) {
  return asAdmin(async (sb) => {
    uuid(id);
    const { count, error: e1 } = await sb.from("products").select("id", { count: "exact", head: true }).eq("category_id", id);
    check(e1);
    if (count) {
      if (moveTo === undefined) throw new ActionError("inUse");
      const target = optionalUuid(moveTo);
      if (target === id) throw new ActionError("invalid");
      check((await sb.from("products").update({ category_id: target }).eq("category_id", id)).error);
    }
    const { data, error } = await sb.from("categories").delete().eq("id", id).select("image_path").single();
    check(error);
    await removeFiles(sb, [data.image_path]);
    return { moved: count ?? 0 };
  });
}
