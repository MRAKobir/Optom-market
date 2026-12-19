"use server";

import { isSafePath } from "@/lib/media";
import { ActionError, asAdmin, bool, check, isoDate, moveRow, optionalUuid, removeFiles, text, uuid } from "../server";

export type PromotionInput = {
  title_uz: string;
  title_ru: string;
  text_uz: string;
  text_ru: string;
  image_path: string | null;
  category_id: string | null;
  starts_on: string;
  ends_on: string;
  is_published: boolean;
};

export async function savePromotion(id: string | null, input: PromotionInput) {
  return asAdmin(async (sb) => {
    const row = {
      title_uz: text(input.title_uz, 200),
      title_ru: text(input.title_ru, 200),
      text_uz: text(input.text_uz, 2000),
      text_ru: text(input.text_ru, 2000),
      image_path: input.image_path || null,
      category_id: optionalUuid(input.category_id),
      starts_on: isoDate(input.starts_on),
      ends_on: isoDate(input.ends_on),
      is_published: bool(input.is_published),
    };
    if (!row.title_uz && !row.title_ru) throw new ActionError("name");
    if (row.starts_on && row.ends_on && row.starts_on > row.ends_on) throw new ActionError("dates");
    if (row.image_path && !isSafePath(row.image_path, "promotions/")) throw new ActionError("invalid");
    if (id) {
      const { data: old, error: e0 } = await sb.from("promotions").select("image_path").eq("id", uuid(id)).single();
      check(e0);
      check((await sb.from("promotions").update(row).eq("id", id)).error);
      if (old.image_path && old.image_path !== row.image_path) await removeFiles(sb, [old.image_path]);
      return { id };
    }
    const { data: first } = await sb.from("promotions").select("sort_order").order("sort_order").limit(1).maybeSingle();
    const { data, error } = await sb.from("promotions").insert({ ...row, sort_order: (first?.sort_order ?? 10) - 10 }).select("id").single();
    check(error);
    return { id: data.id as string };
  });
}

export async function setPromotionPublished(id: string, published: boolean) {
  return asAdmin(async (sb) => {
    check((await sb.from("promotions").update({ is_published: bool(published) }).eq("id", uuid(id))).error);
    return {};
  });
}

export async function movePromotion(id: string, dir: -1 | 1) {
  return asAdmin(async (sb) => {
    await moveRow(sb, "promotions", uuid(id), dir === -1 ? -1 : 1);
    return {};
  });
}

export async function deletePromotion(id: string) {
  return asAdmin(async (sb) => {
    const { data, error } = await sb.from("promotions").delete().eq("id", uuid(id)).select("image_path").single();
    check(error);
    await removeFiles(sb, [data.image_path]);
    return {};
  });
}
