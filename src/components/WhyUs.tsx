"use client";

import { loc } from "@/lib/types";
import { useShop } from "./ShopProvider";

/** Statements the owner has written and verified in Settings. Hidden when empty. */
export function WhyUs() {
  const { t, settings, locale } = useShop();
  const items = settings.why_items.filter((w) => loc(w, "title", locale));
  if (!items.length) return null;
  return (
    <section aria-labelledby="why-title" className="bg-white">
      <div className="shell grid gap-10 py-20 sm:py-28 lg:grid-cols-12 lg:gap-10 lg:py-32">
        <h2 id="why-title" className="h-section lg:col-span-4">{t.why.title}</h2>
        <ul className="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
          {items.map((p, i) => (
            <li key={i} className="border-t border-gilt pt-5">
              <h3 className="font-display text-[1.4rem] leading-snug tracking-[-0.015em]">{loc(p, "title", locale)}</h3>
              <p className="mt-2.5 max-w-[26rem] leading-relaxed text-muted">{loc(p, "text", locale)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
