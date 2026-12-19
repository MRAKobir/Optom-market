import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogView } from "@/components/CatalogView";
import { PageHeading } from "@/components/PageHeading";
import { getProducts } from "@/lib/data";
import { dictionaries } from "@/lib/i18n";

export const revalidate = 3600;
export const metadata: Metadata = { title: dictionaries.uz.catalog.title };

export default async function CatalogPage() {
  const products = await getProducts();
  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-[120px] pb-24 sm:px-8 sm:pt-[140px] sm:pb-32 lg:px-12">
      <PageHeading section="catalog" />
      {/* Search params are read on the client, so the page itself stays static. */}
      <Suspense fallback={<div className="mt-10 h-40 animate-pulse rounded-[18px] bg-stone/60" />}>
        <CatalogView products={products} />
      </Suspense>
    </div>
  );
}
