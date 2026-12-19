"use client";

import Link from "next/link";
import type { ProductWithImages } from "@/lib/types";
import { ArrowUpRight } from "./Icons";
import { ProductCard } from "./ProductCard";
import { SectionHeading } from "./SectionHeading";
import { useShop } from "./ShopProvider";

export function FeaturedProducts({ products }: { products: ProductWithImages[] }) {
  const { t } = useShop();
  return (
    <section id="products" aria-labelledby="products-title" className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8 sm:pb-32 lg:px-12 lg:pb-40">
      <SectionHeading
        id="products-title"
        title={t.products.title}
        lead={t.products.lead}
        aside={
          products.length > 0 && (
            <Link
              href="/products"
              className="group inline-flex h-11 w-fit shrink-0 items-center gap-2 rounded-full border border-graphite/20 px-5 text-[0.92rem] font-medium transition-colors hover:border-graphite"
            >
              {t.products.viewAll}
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          )
        }
      />
      {products.length > 0 ? (
        <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-5 lg:gap-y-14">
          {products.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-10 rounded-[18px] border border-dashed border-line p-8 text-muted">{t.products.empty}</p>
      )}
    </section>
  );
}
