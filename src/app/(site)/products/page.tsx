import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogView } from "@/components/CatalogView";
import { PageBand } from "@/components/PageBand";
import { PageHeading } from "@/components/PageHeading";
import { getProducts } from "@/lib/data";
import { dictionaries } from "@/lib/i18n";

export const revalidate = 3600;
export const metadata: Metadata = { title: dictionaries.uz.catalog.title };

export default async function CatalogPage() {
  const products = await getProducts();
  return (
    <>
      <PageBand><PageHeading section="catalog" /></PageBand>
      <div className="shell pt-4 pb-24 sm:pt-6 sm:pb-32">
      {/* Search params are read on the client, so the page itself stays static. */}
      <Suspense fallback={<div className="mt-4 h-40 animate-pulse rounded-photo bg-stone/60" />}>
        <CatalogView products={products} />
      </Suspense>
      </div>
    </>
  );
}
