"use client";

import { products } from "@/lib/catalog";
import { categoryKeys, formatPrice } from "@/lib/i18n";
import { Photo } from "./Photo";
import { SectionHeading } from "./SectionHeading";
import { useShop } from "./ShopProvider";

export function Products() {
  const { t, locale, category, setCategory } = useShop();
  const list = category === "all" ? products : products.filter((p) => p.category === category);
  const tabs = ["all", ...categoryKeys] as const;

  return (
    <section id="products" aria-labelledby="products-title" className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8 sm:pb-32 lg:px-12 lg:pb-40">
      <SectionHeading id="products-title" title={t.products.title} lead={t.products.lead} />

      <div className="-mx-5 mt-10 overflow-x-auto px-5 no-scrollbar sm:mx-0 sm:px-0">
        <div role="tablist" aria-label={t.catSection.title} className="flex w-max gap-2 border-b border-line pb-4 sm:w-full sm:flex-wrap">
          {tabs.map((k) => {
            const active = category === k;
            return (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="product-grid"
                onClick={() => setCategory(k)}
                className={`h-10 shrink-0 rounded-full px-4 text-[0.9rem] transition-colors duration-300 ${
                  active ? "bg-graphite text-white" : "bg-white text-graphite/75 hover:text-graphite"
                }`}
              >
                {k === "all" ? t.products.all : t.categories[k].name}
              </button>
            );
          })}
        </div>
      </div>

      <ul
        id="product-grid"
        key={category}
        className="fade-in mt-8 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-14"
      >
        {list.map((p) => (
          <li key={p.id}>
            <article className="group flex h-full flex-col">
              <div className="relative overflow-hidden rounded-[16px]">
                <Photo
                  src={p.image}
                  alt={p.name[locale]}
                  sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                  className="aspect-[4/5]"
                  imgClassName="transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.05]"
                />
                {p.tag && (
                  <span
                    className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-[0.72rem] font-medium ${
                      p.tag === "sale" ? "bg-cobalt text-white" : "bg-white text-graphite"
                    }`}
                  >
                    {p.tag === "sale" ? t.products.saleTag : t.products.newTag}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col pt-4">
                <p className="text-[0.78rem] text-muted">{t.categories[p.category].name}</p>
                <h3 className="mt-1 text-[0.98rem] leading-snug font-medium sm:text-[1.05rem]">{p.name[locale]}</h3>
                <p className="mt-1 text-[0.85rem] leading-snug text-muted">{p.detail[locale]}</p>
                <div className="mt-auto flex flex-wrap items-baseline gap-x-2.5 pt-3 tabular-nums">
                  <span className="text-[1rem] font-semibold tracking-[-0.01em]">{formatPrice(p.price, locale)}</span>
                  {p.oldPrice && (
                    <span className="text-[0.82rem] text-muted line-through">{formatPrice(p.oldPrice, locale)}</span>
                  )}
                </div>
                <a
                  href="#contact"
                  className="mt-3 inline-flex w-fit items-center text-[0.86rem] font-medium text-cobalt underline decoration-cobalt/30 underline-offset-4 transition-colors hover:decoration-cobalt"
                >
                  {t.products.ask}
                </a>
              </div>
            </article>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="mt-8 text-muted">{t.products.empty}</p>}
      <p className="mt-12 text-[0.8rem] text-muted">{t.products.note}</p>
    </section>
  );
}
