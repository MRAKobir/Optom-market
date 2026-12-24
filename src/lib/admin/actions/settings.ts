"use server";

import { isSafePath } from "@/lib/media";
import type { WhyItem } from "@/lib/types";
import { ActionError, asAdmin, removeFiles, text, unreferenced, one } from "../server";

export type SettingsInput = {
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
};

/** Accepts "t.me/name", "@name" or a full link and returns https://t.me/name. */
function telegram(v: string) {
  const s = v.trim();
  if (!s) return "";
  const handle = s.match(/^@?([A-Za-z0-9_]{4,64})$/)?.[1];
  const url = handle ? `https://t.me/${handle}` : s.replace(/^(http:\/\/)?(www\.)?(t\.me|telegram\.me)\//, "https://t.me/");
  if (!/^https:\/\/(t\.me|telegram\.me)\/[A-Za-z0-9_+/?=-]+$/.test(url)) throw new ActionError("telegram");
  return url;
}

function instagram(v: string) {
  const s = v.trim();
  if (!s) return "";
  const handle = s.match(/^@?([A-Za-z0-9_.]{1,30})$/)?.[1];
  const url = handle ? `https://instagram.com/${handle}` : s.replace(/^(http:\/\/)?(www\.)?instagram\.com\//, "https://instagram.com/");
  if (!/^https:\/\/(www\.)?instagram\.com\/[A-Za-z0-9_./?=-]+$/.test(url)) throw new ActionError("instagram");
  return url;
}

export async function saveSettings(input: SettingsInput) {
  return asAdmin(async (sb) => {
    const phone = text(input.phone, 25);
    const maps = text(input.maps_url, 1000);
    if (phone && !/^\+?[0-9 ()-]{5,25}$/.test(phone)) throw new ActionError("phone");
    if (maps && !/^https:\/\/[^\s]+$/.test(maps)) throw new ActionError("url");
    if (input.logo_path && !isSafePath(input.logo_path, "site/")) throw new ActionError("invalid");
    if (input.hero_image_path && !(isSafePath(input.hero_image_path, "site/") || isSafePath(input.hero_image_path, "gallery/"))) {
      throw new ActionError("invalid");
    }
    for (const path of [input.market1_image_path, input.market2_image_path]) {
      if (path && !isSafePath(path, "site/")) throw new ActionError("invalid");
    }
    const why = (Array.isArray(input.why_items) ? input.why_items : [])
      .map((w) => ({
        title_uz: text(w?.title_uz, 120),
        title_ru: text(w?.title_ru, 120),
        text_uz: text(w?.text_uz, 400),
        text_ru: text(w?.text_ru, 400),
      }))
      .filter((w) => w.title_uz || w.title_ru)
      .slice(0, 6);

    const row = {
      business_name: text(input.business_name, 120),
      logo_path: input.logo_path || null,
      phone,
      telegram_url: telegram(text(input.telegram_url, 200)),
      instagram_url: instagram(text(input.instagram_url, 200)),
      maps_url: maps,
      address_uz: text(input.address_uz, 300),
      address_ru: text(input.address_ru, 300),
      hours_uz: text(input.hours_uz, 300),
      hours_ru: text(input.hours_ru, 300),
      hero_title_uz: text(input.hero_title_uz, 160),
      hero_title_ru: text(input.hero_title_ru, 160),
      hero_text_uz: text(input.hero_text_uz, 600),
      hero_text_ru: text(input.hero_text_ru, 600),
      hero_image_path: input.hero_image_path || null,
      market1_image_path: input.market1_image_path || null,
      market2_image_path: input.market2_image_path || null,
      about_title_uz: text(input.about_title_uz, 160),
      about_title_ru: text(input.about_title_ru, 160),
      about_uz: text(input.about_uz, 6000),
      about_ru: text(input.about_ru, 6000),
      why_items: why,
    };

    const old = one(await sb.from("website_settings").select("logo_path,hero_image_path,market1_image_path,market2_image_path").eq("id", 1).single());
    const data = one(await sb.from("website_settings").update(row).eq("id", 1).select("*").single());
    const replaced = [
      old.logo_path !== row.logo_path ? old.logo_path : null,
      old.hero_image_path !== row.hero_image_path ? old.hero_image_path : null,
      old.market1_image_path !== row.market1_image_path ? old.market1_image_path : null,
      old.market2_image_path !== row.market2_image_path ? old.market2_image_path : null,
    ];
    await removeFiles(sb, await unreferenced(sb, replaced));
    return { settings: data };
  });
}
