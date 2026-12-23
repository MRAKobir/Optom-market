"use client";

import type { ReactNode } from "react";
import { loc, type Category, type ProductWithImages } from "@/lib/types";
import { ProductSection } from "./ProductSection";
import { useShop } from "./ShopProvider";

/** The homepage shelves. `interlude` (promotion, video, or the shop itself)
 *  goes in after the second department, so the page never runs as one list. */
export function HomeSections({
  newArrivals,
  sections,
  featured,
  interlude,
}: {
  newArrivals: ProductWithImages[];
  sections: { category: Category; products: ProductWithImages[] }[];
  featured: ProductWithImages[];
  interlude?: ReactNode;
}) {
  const { t, locale } = useShop();
  const shelf = ({ category, products }: (typeof sections)[number], i: number) => (
    <ProductSection
      key={category.id}
      id={`dept-${category.slug}`}
      title={loc(category, "name", locale)}
      products={products}
      href={`/products/${category.slug}`}
      linkLabel={t.home.viewAll}
      flip={i % 2 === 1}
      morph
    />
  );
  return (
    <>
      <div className="py-6 lg:py-10">
        <ProductSection id="new" title={t.home.newTitle} lead={t.home.newLead} products={newArrivals} href="/products?sort=newest" linkLabel={t.home.viewAll} />
        {sections.slice(0, 2).map(shelf)}
      </div>
      {interlude}
      <div className="py-6 lg:py-10">
        {sections.slice(2).map((s, i) => shelf(s, i + 2))}
        <ProductSection id="featured" title={t.home.featuredTitle} lead={t.home.featuredLead} products={featured} href="/products" linkLabel={t.products.viewAll} />
      </div>
    </>
  );
}
