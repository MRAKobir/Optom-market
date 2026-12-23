"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDeferredValue, useMemo, useState } from "react";
import { SHOW_PRICES } from "@/lib/features";
import { departments, loc, subcategories, type Category, type ProductWithImages } from "@/lib/types";
import { ChevronLeft, Close, Search, Sort } from "./Icons";
import { ProductCard } from "./ProductCard";
import { useShop } from "./ShopProvider";

const PAGE = 24;
type Sort = "newest" | "price_asc" | "price_desc" | "name";
const SORTS: Sort[] = SHOW_PRICES ? ["newest", "price_asc", "price_desc", "name"] : ["newest", "name"];

// Case-, apostrophe- and script-tolerant matching ("o'g'il" = "oʻgʻil").
const norm = (s: string) =>
  s.toLocaleLowerCase("ru").replace(/[ʻʼ‘’`´']/g, "'").replace(/ё/g, "е").replace(/\s+/g, " ").trim();

/**
 * Search, filter and sort over the products the page already has. With a
 * department, the chips are its subcategories; without one, they link to
 * each department's own page.
 */
export function CatalogView({ products, department }: { products: ProductWithImages[]; department?: Category }) {
  const { t, locale, categories } = useShop();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const subs = department ? subcategories(categories, department.id) : [];
  const sub = subs.find((c) => c.slug === params.get("s"));
  const subId = sub?.id;
  const sortParam = params.get("sort") as Sort | null;
  const sort: Sort = sortParam && SORTS.includes(sortParam) ? sortParam : "newest";
  const [query, setQuery] = useState(params.get("q") ?? "");
  const deferred = useDeferredValue(query);
  const [shown, setShown] = useState(PAGE);

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    setShown(PAGE);
  };

  const index = useMemo(
    () => products.map((p) => ({ p, text: norm(`${p.name_uz} ${p.name_ru} ${p.description_uz} ${p.description_ru}`) })),
    [products],
  );

  // Recomputed per render; the React Compiler memoizes it automatically.
  const list = (() => {
    const q = norm(deferred);
    const rows = index
      .filter(({ p, text }) => (!subId || p.category_id === subId) && (!q || q.split(" ").every((w) => text.includes(w))))
      .map(({ p }) => p);
    const name = (p: ProductWithImages) => loc(p, "name", locale);
    // Products without a price go last when sorting by price.
    const price = (p: ProductWithImages, dir: 1 | -1) => (p.price == null ? Infinity : dir * p.price);
    if (sort === "price_asc") rows.sort((a, b) => price(a, 1) - price(b, 1));
    if (sort === "price_desc") rows.sort((a, b) => price(a, -1) - price(b, -1));
    if (sort === "name") rows.sort((a, b) => name(a).localeCompare(name(b), locale === "ru" ? "ru" : "uz"));
    return rows;
  })();

  const chip = (on: boolean) =>
    `inline-flex h-10 shrink-0 items-center rounded-full px-4 text-[0.9rem] transition-colors duration-300 ${
      on ? "bg-cobalt text-white" : "bg-white text-graphite hover:bg-cobalt-mist hover:text-cobalt"
    }`;

  return (
    <>
      <div className="sticky top-[72px] z-30 -mx-5 bg-paper/95 px-5 py-4 backdrop-blur-xl sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
        <div className="flex items-center gap-2.5 sm:gap-4">
          <label className="relative block min-w-0 flex-1 sm:max-w-xl">
            <span className="sr-only">{t.catalog.search}</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setShown(PAGE);
              }}
              onBlur={() => setParam("q", query.trim() || null)}
              placeholder={t.catalog.search}
              className={`h-12 w-full rounded-full border border-line bg-white pl-12 ${query ? "pr-11" : "pr-4"} text-[1rem] outline-none transition-colors focus:border-cobalt [&::-webkit-search-cancel-button]:hidden`}
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setParam("q", null);
                }}
                aria-label={t.catalog.clear}
                className="absolute top-1/2 right-3 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted hover:bg-stone hover:text-graphite"
              >
                <Close className="h-4 w-4" />
              </button>
            )}
          </label>
          <label className="relative flex shrink-0 items-center gap-3 sm:ml-auto">
            {/* Phones: a round button with the native list behind it. */}
            <Sort className="pointer-events-none absolute left-3.5 h-5 w-5 text-cobalt sm:hidden" />
            <span className="sr-only text-[0.92rem] text-muted sm:not-sr-only">{t.catalog.sort}</span>
            <select
              value={sort}
              onChange={(e) => setParam("sort", e.target.value === "newest" ? null : e.target.value)}
              className="h-12 w-12 appearance-none rounded-full border border-line bg-white text-[0.92rem] text-transparent outline-none focus:border-cobalt sm:w-auto sm:appearance-auto sm:px-4 sm:text-graphite [&>option]:text-graphite"
            >
              <option value="newest">{t.catalog.sortNewest}</option>
              {SHOW_PRICES && <option value="price_asc">{t.catalog.sortPriceAsc}</option>}
              {SHOW_PRICES && <option value="price_desc">{t.catalog.sortPriceDesc}</option>}
              <option value="name">{t.catalog.sortName}</option>
            </select>
          </label>
        </div>
      </div>

      <div className="mt-2 flex flex-col gap-5">
        <div className="-mx-5 overflow-x-auto px-5 no-scrollbar sm:mx-0 sm:px-0">
          {department ? (
            subs.length > 0 && (
              <div role="group" aria-label={t.catalog.sub} className="flex w-max gap-2 sm:w-full sm:flex-wrap">
                <button type="button" aria-pressed={!sub} onClick={() => setParam("s", null)} className={chip(!sub)}>
                  {t.catalog.allIn}
                </button>
                {subs.map((c) => (
                  <button key={c.id} type="button" aria-pressed={sub?.id === c.id} onClick={() => setParam("s", c.slug)} className={chip(sub?.id === c.id)}>
                    {loc(c, "name", locale)}
                  </button>
                ))}
              </div>
            )
          ) : (
            <nav aria-label={t.catalog.filter} className="flex w-max gap-2 sm:w-full sm:flex-wrap">
              <span className={chip(true)} aria-current="page">{t.products.all}</span>
              {departments(categories).map((c) => (
                <Link key={c.id} href={`/products/${c.slug}`} className={chip(false)}>
                  {loc(c, "name", locale)}
                </Link>
              ))}
            </nav>
          )}
        </div>
        <p className="text-[0.88rem] text-muted" aria-live="polite">{t.catalog.results(list.length)}</p>
      </div>

      {list.length > 0 ? (
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-12">
          {list.slice(0, shown).map((p, i) => (
            <li key={p.id}>
              <ProductCard product={p} priority={i < 4} showCategory={!department} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-photo border border-dashed border-line p-8 text-muted">
          {products.length ? t.catalog.noResults : t.products.empty}
        </p>
      )}
      {list.length > shown && (
        <div className="mt-14 flex justify-center">
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE)}
            className="btn btn-line px-7"
          >
            {t.catalog.loadMore} ({list.length - shown})
          </button>
        </div>
      )}
    </>
  );
}

export function CatalogBack() {
  const { t } = useShop();
  return (
    <Link href="/products" className="mb-4 inline-flex w-fit items-center gap-1.5 text-[0.95rem] text-white/75 transition-colors hover:text-white">
      <ChevronLeft className="h-4 w-4" /> {t.catalog.allDepartments}
    </Link>
  );
}
