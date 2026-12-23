"use client";

import Link from "next/link";
import { departments, loc } from "@/lib/types";
import { useShop } from "./ShopProvider";

/** The shop directory: every department by name, stocked ones first. */
export function Categories({ counts, total }: { counts: Record<string, number>; total: number }) {
  const { t, categories: all, locale } = useShop();
  const list = departments(all);
  if (!list.length) return null;
  const sorted = [...list.filter((c) => counts[c.id]), ...list.filter((c) => !counts[c.id])];

  return (
    <section id="departments" aria-labelledby="departments-title" className="bg-white">
      <div className="shell grid gap-10 py-20 sm:py-28 lg:grid-cols-12 lg:gap-10 lg:py-32">
        <div className="lg:col-span-4">
          <h2 id="departments-title" className="h-section">{t.catSection.title}</h2>
          <p className="mt-5 max-w-[27rem] text-[1.05rem] leading-[1.65] text-muted">{t.intro.statement}</p>
          <Link href="/products" className="btn btn-cobalt mt-8">
            {t.products.viewAll}
            <span className="font-normal text-white/75 tabular-nums">{total}</span>
          </Link>
        </div>
        <ul className="border-t border-graphite/80 sm:grid sm:grid-cols-2 sm:gap-x-10 lg:col-span-7 lg:col-start-6">
          {sorted.map((c) => {
            const n = counts[c.id] ?? 0;
            return (
              <li key={c.id} className="border-b border-line">
                <Link href={`/products/${c.slug}`} className="group flex items-baseline justify-between gap-4 py-4 sm:py-5">
                  <span className={`font-display text-[1.2rem] leading-snug tracking-[-0.012em] transition-colors duration-300 group-hover:text-cobalt sm:text-[1.3rem] ${n ? "" : "text-muted"}`}>
                    {loc(c, "name", locale)}
                  </span>
                  <span className="shrink-0 text-[0.9rem] text-muted tabular-nums">{n || t.catSection.soon}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
