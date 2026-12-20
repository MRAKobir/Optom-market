"use client";

import { loc, type Category, type ProductWithImages } from "@/lib/types";
import { ProductSection } from "./ProductSection";
import { useShop } from "./ShopProvider";

export function HomeSections({
  newArrivals,
  sections,
  featured,
}: {
  newArrivals: ProductWithImages[];
  sections: { category: Category; products: ProductWithImages[] }[];
  featured: ProductWithImages[];
}) {
  const { t, locale } = useShop();
  return (
    <>
      <ProductSection id="new" title={t.home.newTitle} lead={t.home.newLead} products={newArrivals} href="/products?sort=newest" linkLabel={t.home.viewAll} />
      {sections.map(({ category, products }) => (
        <ProductSection
          key={category.id}
          id={`dept-${category.slug}`}
          title={loc(category, "name", locale)}
          products={products}
          href={`/products/${category.slug}`}
          linkLabel={t.home.viewAll}
        />
      ))}
      <ProductSection id="featured" title={t.home.featuredTitle} lead={t.home.featuredLead} products={featured} href="/products" linkLabel={t.products.viewAll} />
    </>
  );
}
