"use client";

import Link from "next/link";
import { mediaUrl } from "@/lib/media";
import { departments, loc } from "@/lib/types";
import { StarMark } from "./Logo";
import { ArrowUpRight } from "./Icons";
import { Photo } from "./Photo";
import { SectionHeading } from "./SectionHeading";
import { useShop } from "./ShopProvider";

// Tailwind needs literal class names, so the column counts are spelled out.
const restCols: Record<number, string> = {
  1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5",
};

/** Two feature departments on top, the rest in one even row below. */
export function Categories({ covers, counts }: { covers: Record<string, string>; counts: Record<string, number> }) {
  const { t, categories: all, locale } = useShop();
  const categories = departments(all);
  if (!categories.length) return null;
  const top = categories.slice(0, 2);
  const rest = categories.slice(2);
  const cols = rest.length > 5 ? "lg:grid-cols-4" : restCols[rest.length] ?? "lg:grid-cols-4";

  const tile = (c: (typeof categories)[number], big: boolean) => {
    const src = mediaUrl(c.image_path) ?? covers[c.id];
    const name = loc(c, "name", locale);
    const n = counts[c.id] ?? 0;
    return (
      <Link href={`/products/${c.slug}`} className="group flex h-full w-full flex-col" aria-label={`${name} — ${t.catSection.view}`}>
        <div className={`relative w-full overflow-hidden rounded-[18px] ${big ? "aspect-[4/3] lg:aspect-[7/5]" : "aspect-[4/5]"}`}>
          {src ? (
            <Photo
              src={src}
              alt=""
              sizes={big ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 20vw, 50vw"}
              className="h-full w-full"
              imgClassName="transition-transform duration-[1.4s] ease-out-soft group-hover:scale-[1.045]"
            />
          ) : (
            <div className="relative grid h-full w-full place-items-center bg-cobalt-mist">
              <StarMark className="h-16 w-16 text-cobalt/25 transition-transform duration-[1.4s] ease-out-soft group-hover:rotate-45 [--color-paper:var(--color-cobalt-mist)]" />
            </div>
          )}
          <span className="absolute top-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-graphite backdrop-blur transition-all duration-500 ease-out-soft sm:top-4 sm:right-4 lg:h-10 lg:w-10 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
        <h3 className={`mt-4 font-display font-normal tracking-[-0.04em] ${big ? "text-[1.4rem] sm:text-[1.9rem]" : "text-[1.05rem] sm:text-[1.25rem]"}`}>
          {name}
        </h3>
        {n > 0 && <p className="mt-1 text-[0.85rem] text-muted">{t.catSection.count(n)}</p>}
      </Link>
    );
  };

  return (
    <section id="departments" aria-labelledby="departments-title" className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8 sm:pb-32 lg:px-12 lg:pb-40">
      <SectionHeading id="departments-title" title={t.catSection.title} lead={t.catSection.lead} />
      <ul className="mt-12 grid gap-x-3 gap-y-8 sm:mt-14 sm:grid-cols-2 sm:gap-x-4 lg:gap-x-5">
        {top.map((c) => <li key={c.id}>{tile(c, true)}</li>)}
      </ul>
      {rest.length > 0 && (
        <ul className={`mt-10 grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-4 lg:mt-12 lg:gap-x-5 ${cols}`}>
          {rest.map((c) => <li key={c.id}>{tile(c, false)}</li>)}
        </ul>
      )}
    </section>
  );
}
