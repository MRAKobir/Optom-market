"use client";

import type { Dictionary } from "@/lib/i18n";
import { useShop } from "./ShopProvider";

type Section = "catalog" | "promo" | "media" | "about" | "contact";

/** Inner-page title. Takes dictionary keys (not strings) so it follows the active language. */
export function PageHeading({
  section,
  titleKey = "title",
  leadKey = "lead",
  override,
}: {
  section: Section;
  titleKey?: string;
  leadKey?: string | null;
  /** Owner-written title per language, shown instead of the default when filled. */
  override?: { uz: string; ru: string };
}) {
  const { t, locale } = useShop();
  const s = t[section] as Dictionary[Section] & Record<string, unknown>;
  const title = (override && (override[locale] || override[locale === "uz" ? "ru" : "uz"])) || String(s[titleKey] ?? "");
  const lead = leadKey ? (s[leadKey] as string | undefined) : undefined;
  return (
    <div className="max-w-[48rem]">
      <h1 className="font-display text-[clamp(2.2rem,5.5vw,4.6rem)] leading-[1] font-light tracking-[-0.055em] text-balance">{title}</h1>
      {typeof lead === "string" && lead && (
        <p className="mt-5 max-w-[38rem] text-[1.05rem] leading-relaxed text-muted sm:text-[1.12rem]">{lead}</p>
      )}
    </div>
  );
}
