"use client";

import { departments } from "@/lib/types";
import { useShop } from "./ShopProvider";

export function Intro({ productCount, photoCount }: { productCount: number; photoCount: number }) {
  const { t, categories: allCategories } = useShop();
  const categories = departments(allCategories);
  // Live counts from the database: these are facts, not marketing claims.
  const facts = [
    { k: categories.length, v: t.intro.categories },
    { k: productCount, v: t.intro.products },
    { k: photoCount, v: t.intro.photos },
  ].filter((f) => f.k > 0);

  return (
    <section aria-label={t.nav.about} className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-40">
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
        <p className="text-[1.25rem] leading-[1.4] font-normal tracking-[-0.015em] text-balance sm:text-[1.5rem] lg:col-span-8 lg:text-[1.85rem] lg:leading-[1.3]">
          {t.intro.statement}
        </p>
        {facts.length > 0 && (
          <dl className="grid grid-cols-3 gap-4 self-end border-t border-graphite pt-6 lg:col-span-3 lg:col-start-10 lg:grid-cols-1 lg:gap-0 lg:border-t-0 lg:pt-0">
            {facts.map((f) => (
              <div key={f.v} className="lg:flex lg:items-baseline lg:gap-5 lg:border-t lg:border-line lg:py-5 lg:first:border-graphite">
                <dt className="font-display text-[1.9rem] leading-none font-light tracking-[-0.05em] text-cobalt tabular-nums lg:w-16 lg:shrink-0">
                  {f.k}
                </dt>
                <dd className="mt-2 text-[0.85rem] leading-snug text-muted sm:text-[0.95rem] lg:mt-0">{f.v}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
