import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CatalogBack, CatalogView } from "@/components/CatalogView";
import { PageBand } from "@/components/PageBand";
import { PageHeading } from "@/components/PageHeading";
import { ProductDetail } from "@/components/ProductDetail";
import { getCategories, getProduct, getProducts, getSettings } from "@/lib/data";
import { dictionaries } from "@/lib/i18n";
import { mediaUrl } from "@/lib/media";
import { SITE_URL } from "@/lib/site";
import { categoryTree, departmentOf, mainImage } from "@/lib/types";

export const revalidate = 3600;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// One segment serves two kinds of page: /products/<department-slug> lists a
// department, /products/<product-id> shows one product. Slugs can never look
// like UUIDs, so the two never collide. Pages are built on first visit (ISR).
export async function generateStaticParams() {
  return [];
}

/** The path search engines may show above a result: Katalog › Oshxona › product. */
function Trail({ steps }: { steps: { name: string; path: string }[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: steps.map((s, i) => ({ "@type": "ListItem", position: i + 1, name: s.name, item: `${SITE_URL}${s.path}` })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

async function resolve(slug: string) {
  if (UUID.test(slug)) {
    const product = await getProduct(slug);
    return product ? ({ kind: "product", product } as const) : null;
  }
  const department = (await getCategories()).find((c) => c.slug === slug && !c.parent_id);
  return department ? ({ kind: "department", department } as const) : null;
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const page = await resolve(slug);
  if (!page) return {};
  const shop = (await getSettings()).business_name;
  // Pages are served in Uzbek; naming the Russian title too lets people who
  // search in Russian find them.
  const names = (r: { name_uz: string; name_ru: string }) => [...new Set([r.name_uz, r.name_ru].filter(Boolean))].join(" / ");
  if (page.kind === "department") {
    return { title: page.department.name_uz, description: [names(page.department), shop].filter(Boolean).join(" — ") };
  }
  const p = page.product;
  const img = mainImage(p);
  return {
    title: p.name_uz || p.name_ru,
    description: (p.description_uz || p.description_ru).slice(0, 160) || [names(p), shop].filter(Boolean).join(" — "),
    openGraph: img ? { images: [{ url: mediaUrl(img.path)!, width: img.width, height: img.height }] } : undefined,
  };
}

export default async function ProductsSlugPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const page = await resolve(slug);
  if (!page) notFound();
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);

  const catalog = { name: dictionaries.uz.catalog.title, path: "/products" };

  if (page.kind === "product") {
    const dept = departmentOf(categories, page.product.category_id);
    const ids = new Set(dept ? categoryTree(categories, dept.id) : []);
    const related = products.filter((p) => p.id !== page.product.id && p.category_id && ids.has(p.category_id)).slice(0, 4);
    return (
      <>
        <Trail
          steps={[
            catalog,
            ...(dept ? [{ name: dept.name_uz, path: `/products/${dept.slug}` }] : []),
            { name: page.product.name_uz || page.product.name_ru, path: `/products/${page.product.id}` },
          ]}
        />
        <ProductDetail product={page.product} video={page.product.video} related={related} />
      </>
    );
  }

  const dept = page.department;
  const ids = new Set(categoryTree(categories, dept.id));
  const list = products.filter((p) => p.category_id && ids.has(p.category_id));
  const picked = list.filter((p) => p.show_on_home).sort((a, b) => a.home_order - b.home_order);
  const cover = mediaUrl(dept.image_path) ?? mediaUrl([...picked, ...list].map(mainImage).find(Boolean)?.path);
  return (
    <>
      <Trail steps={[catalog, { name: dept.name_uz, path: `/products/${dept.slug}` }]} />
      <PageBand photo={cover}>
      <CatalogBack />
      <PageHeading section="catalog" leadKey={null} override={{ uz: dept.name_uz, ru: dept.name_ru }} />
      </PageBand>
      <div className="shell pt-4 pb-24 sm:pt-6 sm:pb-32">
      <Suspense fallback={<div className="mt-4 h-40 animate-pulse rounded-photo bg-stone/60" />}>
        <CatalogView products={list} department={dept} />
      </Suspense>
      </div>
    </>
  );
}
