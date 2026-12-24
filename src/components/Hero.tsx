"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { mediaUrl } from "@/lib/media";
import { loc, type Category } from "@/lib/types";
import { Search } from "./Icons";
import { Photo } from "./Photo";
import { useShop } from "./ShopProvider";

export type Aisle = { category: Category; src: string; count: number };

/**
 * The owner's two shopfronts first, then the departments as aisles side by
 * side. Pointing at an aisle (or tabbing to it) opens it wider.
 */
export function Hero({ aisles }: { aisles: Aisle[] }) {
  const { t, locale, settings } = useShop();
  const router = useRouter();
  // The second aisle starts open, so the row reads as something that moves.
  const [open, setOpen] = useState(aisles.length > 2 ? 1 : 0);
  const customTitle = loc(settings, "hero_title", locale);
  const lead = loc(settings, "hero_text", locale) || t.hero.lead;
  const backdrop = mediaUrl(settings.hero_image_path);
  const markets = [
    { name: t.markets.one, text: t.markets.oneText, href: "/products", src: mediaUrl(settings.market1_image_path) ?? "/images/market-perfumery.jpg" },
    { name: t.markets.two, text: t.markets.twoText, href: "/products/qurilish-mollari", src: mediaUrl(settings.market2_image_path) ?? "/images/market-building.jpg" },
  ];

  const intro = (
    <>
      <p className="max-w-[34rem] text-[0.9rem] leading-[1.55] whitespace-pre-line text-white/75 sm:text-[1.06rem] sm:leading-[1.6]">{lead}</p>
      <form
        role="search"
        action="/products"
        onSubmit={(e) => {
          e.preventDefault();
          const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
          router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
        }}
        className="mt-4 flex h-12 max-w-[34rem] items-center rounded-full bg-white p-1 pl-4 sm:mt-5 sm:h-14 sm:p-1.5 sm:pl-5 text-graphite focus-within:ring-2 focus-within:ring-gilt"
      >
        <Search className="h-4 w-4 shrink-0 text-muted sm:h-5 sm:w-5" />
        <input
          type="search"
          name="q"
          aria-label={t.catalog.search}
          placeholder={t.catalog.search}
          className="h-full min-w-0 flex-1 bg-transparent px-3 text-[0.92rem] outline-none sm:text-[1rem] placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
        />
        <button type="submit" className="btn btn-gilt h-10 px-4 text-[0.88rem] hover:bg-gilt sm:h-11 sm:px-5 sm:text-[0.95rem]">{t.catalog.searchCta}</button>
      </form>
    </>
  );

  return (
    <section id="top" className="relative isolate flex flex-col bg-glaze text-white">
      {backdrop && (
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <Photo src={backdrop} alt="" sizes="100vw" priority className="h-full w-full bg-glaze" imgClassName="opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-r from-glaze via-glaze/70 to-glaze/30" />
        </div>
      )}
      <div className="shell grid gap-6 pt-[76px] pb-4 sm:pt-28 sm:pb-6 lg:grid-cols-12 lg:items-end lg:gap-10 lg:pt-28 lg:pb-8">
        <h1 className="font-display text-[clamp(1.7rem,4.8vw,4.4rem)] leading-[1.02] sm:leading-[0.98] font-normal tracking-[-0.035em] text-balance lg:col-span-7">
          {customTitle || (
            <>
              <span className="block">{t.hero.l1}</span>
              <span className="block">{t.hero.l2}</span>
            </>
          )}
        </h1>
        <div className="hidden min-w-0 lg:col-span-5 lg:block xl:col-span-4 xl:col-start-9">{intro}</div>
      </div>

      <ul className="grid gap-[3px] md:grid-cols-2">
        {markets.map((m, i) => (
          <li key={m.href} className="unveil" style={{ animationDelay: `${80 + i * 140}ms` }}>
            <Link href={m.href} className="group relative block overflow-hidden focus-visible:-outline-offset-4 focus-visible:outline-white">
              <Photo src={m.src} alt={m.name} sizes="(min-width: 768px) 50vw, 100vw" priority className="aspect-[30/19] bg-glaze-deep" imgClassName="transition-transform duration-[1200ms] ease-out-soft group-hover:scale-[1.035]" />
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-glaze-deep/85 via-glaze-deep/30 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 block p-4 sm:p-6 xl:p-8">
                <span className="block font-display text-[1.3rem] leading-[1.1] tracking-[-0.015em] sm:text-[1.6rem] xl:text-[2rem]">{m.name}</span>
                <span className="mt-1 block text-[0.85rem] text-white/85 sm:text-[0.98rem]">{m.text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="shell py-5 sm:py-8 lg:hidden">{intro}</div>

      {aisles.length > 0 && (
        <ul className="grid grid-cols-2 gap-[3px] lg:mt-[3px] lg:flex lg:h-[440px]">
          {aisles.map(({ category, src, count }, i) => {
            const name = loc(category, "name", locale);
            return (
              <li
                key={category.id}
                data-open={i === open}
                onMouseEnter={() => setOpen(i)}
                onFocus={() => setOpen(i)}
                className={`aisle ${i === 0 && aisles.length % 2 ? "col-span-2" : ""}`}
              >
                <Link href={`/products/${category.slug}`} className="group relative block h-[46vw] max-h-[340px] min-h-[190px] overflow-hidden focus-visible:-outline-offset-4 focus-visible:outline-white lg:h-full lg:max-h-none">
                  <span className="unveil absolute inset-0 block" style={{ animationDelay: `${120 + i * 110}ms` }}>
                    {/* The photo keeps one width, so opening an aisle uncovers more of it instead of zooming. */}
                    <span className="absolute inset-y-0 left-1/2 block w-full -translate-x-1/2 lg:w-[max(100%,46vw)]">
                      <Photo src={src} alt="" sizes="(min-width: 1024px) 46vw, 50vw" className="h-full w-full bg-glaze-deep" imgClassName="object-[50%_35%]" />
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 bg-gradient-to-t from-glaze-deep/90 via-glaze-deep/20 via-45% to-transparent`}
                  />
                  <span className="absolute inset-x-0 bottom-0 block p-4 sm:p-6 lg:p-5 xl:p-8">
                    <span
                      aria-hidden="true"
                      className={`mb-4 hidden h-px origin-left bg-gilt transition-transform duration-[900ms] ease-out-soft lg:block ${i === open ? "scale-x-100" : "scale-x-[0.12]"}`}
                    />
                    <span className="block font-display text-[1.15rem] leading-[1.1] tracking-[-0.015em] text-balance sm:text-[1.5rem] lg:text-[1.35rem] xl:text-[1.75rem]">{name}</span>
                    <span className="mt-1.5 block text-[0.85rem] text-white/80 tabular-nums sm:text-[0.95rem]">{t.catSection.count(count)}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
