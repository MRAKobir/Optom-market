"use client";

import { loc } from "@/lib/types";
import { Basket, Chat, Shield, Tag } from "./Icons";
import { useShop } from "./ShopProvider";

const icons = [Basket, Shield, Tag, Chat];

/** Statements the owner has written and verified in Settings. Hidden when empty. */
export function WhyUs() {
  const { t, settings, locale } = useShop();
  const items = settings.why_items.filter((w) => loc(w, "title", locale));
  if (!items.length) return null;
  return (
    <section aria-labelledby="why-title" className="border-y border-line bg-white">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-12 lg:gap-8 lg:px-12 lg:py-36">
        <div className="lg:col-span-4">
          <h2 id="why-title" className="font-display text-[clamp(1.9rem,4.2vw,3.6rem)] leading-[1.04] font-light tracking-[-0.05em] text-balance lg:sticky lg:top-28">
            {t.why.title}
          </h2>
        </div>
        <ul className="grid gap-x-10 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
          {items.map((p, i) => {
            const Icon = icons[i % icons.length];
            return (
              <li key={i} className="border-t border-line py-8 sm:py-10">
                <Icon className="h-7 w-7 text-cobalt" />
                <h3 className="mt-6 text-[1.2rem] font-medium tracking-[-0.015em] sm:text-[1.3rem]">{loc(p, "title", locale)}</h3>
                <p className="mt-2.5 max-w-[24rem] leading-relaxed text-muted">{loc(p, "text", locale)}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
