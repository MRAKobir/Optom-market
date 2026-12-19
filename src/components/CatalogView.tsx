"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDeferredValue, useMemo, useState } from "react";
import { loc, type ProductWithImages } from "@/lib/types";
import { Close, Search } from "./Icons";
import { ProductCard } from "./ProductCard";
import { useShop } from "./ShopProvider";

const PAGE = 24;

// Case-, apostrophe- and script-tolerant matching ("o'g'il" = "oʻgʻil").
const norm = (s: string) =>
  s.toLocaleLowerCase("ru").replace(/[ʻʼ‘’`´']/g, "'").replace(/ё/g, "е").replace(/\s+/g, " ").trim();

export function CatalogView({ products }: { products: ProductWithImages[] }) {
  const { t, locale, categories } = useShop();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const slug = params.get("c") ?? "all";
  const active = categories.find((c) => c.slug === slug);
  const [query, setQuery] = useState(params.get("q") ?? "");
  const deferred = useDeferredValue(query);
  const [shown, setShown] = useState(PAGE);

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const index = useMemo(
    () => products.map((p) => ({ p, text: norm(`${p.name_uz} ${p.name_ru} ${p.description_uz} ${p.description_ru}`) })),
    [products],
  );

  const list = useMemo(() => {
    const q = norm(deferred);
    return index
      .filter(({ p, text }) => (!active || p.category_id === active.id) && (!q || q.split(" ").every((w) => text.includes(w))))
      .map(({ p }) => p);
  }, [index, deferred, active]);

  const tabs = [{ slug: "all", label: t.products.all }, ...categories.map((c) => ({ slug: c.slug, label: loc(c, "name", locale) }))];

  return (
    <>
      <div className="mt-10 flex flex-col gap-5">
        <label className="relative block max-w-xl">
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
            className="h-13 w-full rounded-full border border-line bg-white pr-12 pl-12 text-[1rem] outline-none transition-colors focus:border-graphite [&::-webkit-search-cancel-button]:hidden"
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

        <div className="-mx-5 overflow-x-auto px-5 no-scrollbar sm:mx-0 sm:px-0">
          <div role="group" aria-label={t.catalog.filter} className="flex w-max gap-2 sm:w-full sm:flex-wrap">
            {tabs.map((tab) => {
              const on = tab.slug === (active ? active.slug : "all");
              return (
                <button
                  key={tab.slug}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    setParam("c", tab.slug === "all" ? null : tab.slug);
                    setShown(PAGE);
                  }}
                  className={`h-10 shrink-0 rounded-full px-4 text-[0.9rem] transition-colors duration-300 ${
                    on ? "bg-graphite text-white" : "bg-white text-graphite/75 hover:text-graphite"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
        <p className="text-[0.88rem] text-muted" aria-live="polite">{t.catalog.results(list.length)}</p>
      </div>

      {list.length > 0 ? (
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-14">
          {list.slice(0, shown).map((p, i) => (
            <li key={p.id}>
              <ProductCard product={p} priority={i < 4} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 rounded-[18px] border border-dashed border-line p-8 text-muted">
          {products.length ? t.catalog.noResults : t.products.empty}
        </p>
      )}
      {list.length > shown && (
        <div className="mt-14 flex justify-center">
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE)}
            className="inline-flex h-12 items-center rounded-full border border-graphite/20 px-7 font-medium transition-colors hover:border-graphite"
          >
            {t.catalog.loadMore} ({list.length - shown})
          </button>
        </div>
      )}
    </>
  );
}
