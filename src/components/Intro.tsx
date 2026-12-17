"use client";

import { useShop } from "./ShopProvider";

export function Intro() {
  const { t } = useShop();
  return (
    <section aria-label="About the market" className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-40">
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-8">
        <p className="text-[1.5rem] leading-[1.35] font-normal tracking-[-0.02em] text-balance sm:text-[2rem] lg:col-span-8 lg:text-[2.6rem] lg:leading-[1.22]">
          {t.intro.statement}
        </p>
        <dl className="grid grid-cols-3 gap-4 self-end border-t border-graphite pt-6 lg:col-span-3 lg:col-start-10 lg:grid-cols-1 lg:gap-0 lg:border-t-0 lg:pt-0">
          {t.intro.facts.map((f) => (
            <div key={f.k + f.v} className="lg:flex lg:items-baseline lg:gap-5 lg:border-t lg:border-line lg:py-5 lg:first:border-graphite">
              <dt className="font-display text-[2.25rem] leading-none font-light tracking-[-0.05em] text-cobalt lg:w-12 lg:shrink-0">
                {f.k}
              </dt>
              <dd className="mt-2 text-[0.85rem] leading-snug text-muted sm:text-[0.95rem] lg:mt-0">{f.v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
