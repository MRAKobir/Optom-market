"use client";

import { categoryImages } from "@/lib/catalog";
import { categoryKeys } from "@/lib/i18n";
import { ArrowUpRight } from "./Icons";
import { Photo } from "./Photo";
import { SectionHeading } from "./SectionHeading";
import { useShop } from "./ShopProvider";

// Two feature departments on top, four portrait tiles below.
const layout = [
  { cell: "col-span-2 lg:col-span-7", media: "aspect-[4/3] lg:aspect-[7/5]" },
  { cell: "col-span-2 lg:col-span-5", media: "aspect-[4/3] lg:aspect-auto lg:flex-1" },
  { cell: "lg:col-span-3", media: "aspect-[4/5]" },
  { cell: "lg:col-span-3", media: "aspect-[4/5]" },
  { cell: "lg:col-span-3", media: "aspect-[4/5]" },
  { cell: "lg:col-span-3", media: "aspect-[4/5]" },
];

export function Categories() {
  const { t, showCategory } = useShop();

  return (
    <section id="departments" aria-labelledby="departments-title" className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8 sm:pb-32 lg:px-12 lg:pb-40">
      <SectionHeading id="departments-title" title={t.catSection.title} lead={t.catSection.lead} />

      <ul className="mt-12 grid grid-cols-2 gap-x-3 gap-y-8 sm:mt-14 sm:gap-x-4 sm:gap-y-10 lg:grid-cols-12 lg:gap-x-5 lg:gap-y-12">
        {categoryKeys.map((k, i) => {
          const c = t.categories[k];
          const big = i < 2;
          return (
            <li key={k} className={layout[i].cell}>
              <button
                type="button"
                onClick={() => showCategory(k)}
                className="group flex h-full w-full flex-col text-left"
                aria-label={`${c.name} — ${t.catSection.view}`}
              >
                <div className={`relative w-full overflow-hidden rounded-[18px] ${layout[i].media}`}>
                  <Photo
                    src={categoryImages[k]}
                    alt=""
                    sizes={big ? "(min-width: 1024px) 58vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                    className="h-full w-full"
                    imgClassName="transition-transform duration-[1.4s] ease-out-soft group-hover:scale-[1.045]"
                  />
                  <span className="absolute top-3 right-3 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-graphite opacity-0 backdrop-blur transition-all duration-500 ease-out-soft group-hover:opacity-100 group-focus-visible:opacity-100 sm:top-4 sm:right-4 max-lg:opacity-100 max-lg:h-9 max-lg:w-9">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <h3 className={`font-display font-normal tracking-[-0.04em] ${big ? "text-[1.5rem] sm:text-[1.9rem]" : "text-[1.15rem] sm:text-[1.35rem]"}`}>
                      {c.name}
                    </h3>
                    <p className="mt-1.5 text-[0.85rem] leading-snug text-muted sm:text-[0.92rem]">{c.items}</p>
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
