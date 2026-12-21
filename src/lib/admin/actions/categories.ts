"use server";

import { isSafePath } from "@/lib/media";
import { ActionError, asAdmin, bool, check, moveRow, one, optionalUuid, removeFiles, text, uuid } from "../server";

export type CategoryInput = {
  name_uz: string;
  name_ru: string;
  slug: string;
  is_active: boolean;
  image_path: string | null;
  parent_id: string | null;
  phone: string;
};

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const UUIDISH = /^[0-9a-f]{8}-[0-9a-f]{4}-/;

export async function saveCategory(id: string | null, input: CategoryInput) {
  return asAdmin(async (sb) => {
    const row = {
      name_uz: text(input.name_uz, 120),
      name_ru: text(input.name_ru, 120),
      slug: text(input.slug, 60).toLowerCase(),
      is_active: bool(input.is_active),
      image_path: input.image_path ? input.image_path : null,
      parent_id: optionalUuid(input.parent_id),
      phone: text(input.phone, 25),
    };
    // Only departments carry their own phone; subcategories use their department's.
    if (row.parent_id) row.phone = "";
    if (row.phone && !/^\+?[0-9 ()-]{5,25}$/.test(row.phone)) throw new ActionError("phone");
    if (!row.name_uz || !row.name_ru) throw new ActionError("names");
    // Slugs share the /products/<x> address with product ids, so they must
    // never look like one.
    if (!SLUG.test(row.slug) || UUIDISH.test(row.slug)) throw new ActionError("slug");
    if (row.image_path && !isSafePath(row.image_path, "categories/")) throw new ActionError("invalid");
    if (row.parent_id) {
      if (row.parent_id === id) throw new ActionError("parent");
      const parent = one(await sb.from("categories").select("parent_id").eq("id", row.parent_id).single());
      if (parent.parent_id) throw new ActionError("parent");
    }

    if (id) {
      const old = one(await sb.from("categories").select("image_path,parent_id").eq("id", uuid(id)).single());
      const patch: Record<string, unknown> = { ...row };
      // Moving between levels puts the category at the end of its new list.
      if (old.parent_id !== row.parent_id) patch.sort_order = await nextOrder(sb, row.parent_id);
      check((await sb.from("categories").update(patch).eq("id", id)).error);
      if (old.image_path && old.image_path !== row.image_path) await removeFiles(sb, [old.image_path]);
      return { id };
    }
    const data = one(await sb.from("categories").insert({ ...row, sort_order: await nextOrder(sb, row.parent_id) }).select("id").single());
    return { id: data.id as string };
  });
}

async function nextOrder(sb: Parameters<Parameters<typeof asAdmin>[0]>[0], parent: string | null) {
  let q = sb.from("categories").select("sort_order").order("sort_order", { ascending: false }).limit(1);
  q = parent ? q.eq("parent_id", parent) : q.is("parent_id", null);
  const { data } = await q.maybeSingle();
  return (data?.sort_order ?? 0) + 10;
}

export async function setCategoryActive(id: string, active: boolean) {
  return asAdmin(async (sb) => {
    check((await sb.from("categories").update({ is_active: bool(active) }).eq("id", uuid(id))).error);
    return {};
  });
}

/** Moves a category up or down among its siblings. */
export async function moveCategory(id: string, dir: -1 | 1) {
  return asAdmin(async (sb) => {
    const row = one(await sb.from("categories").select("parent_id").eq("id", uuid(id)).single());
    await moveRow(sb, "categories", id, dir === -1 ? -1 : 1, { column: "parent_id", value: row.parent_id });
    return {};
  });
}

/**
 * Safe delete: products are never deleted with their category. If the
 * category has products, the caller must choose where they go — another
 * category, or "none" (explicit null). A department with subcategories
 * cannot be deleted until they are removed. The foreign keys
 * (ON DELETE RESTRICT) enforce both rules in the database as well.
 */
export async function deleteCategory(id: string, moveTo: string | null | undefined) {
  return asAdmin(async (sb) => {
    uuid(id);
    const { count: subs, error: e0 } = await sb.from("categories").select("id", { count: "exact", head: true }).eq("parent_id", id);
    check(e0);
    if (subs) throw new ActionError("hasChildren");
    const { count, error: e1 } = await sb.from("products").select("id", { count: "exact", head: true }).eq("category_id", id);
    check(e1);
    if (count) {
      if (moveTo === undefined) throw new ActionError("inUse");
      const target = optionalUuid(moveTo);
      if (target === id) throw new ActionError("invalid");
      check((await sb.from("products").update({ category_id: target }).eq("category_id", id)).error);
    }
    const data = one(await sb.from("categories").delete().eq("id", id).select("image_path").single());
    await removeFiles(sb, [data.image_path]);
    return { moved: count ?? 0 };
  });
}
