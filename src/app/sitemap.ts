import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/data";
import { mediaUrl } from "@/lib/media";
import { SITE_URL } from "@/lib/site";
import { departments, mainImage } from "@/lib/types";

export const revalidate = 3600;

/** Every public page, so search engines can find all departments and products. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  return [
    ...["", "/products", "/promotions", "/gallery", "/about", "/contact"].map((path) => ({ url: `${SITE_URL}${path || "/"}` })),
    ...departments(categories).map((c) => ({ url: `${SITE_URL}/products/${c.slug}` })),
    ...products.map((p) => {
      const image = mediaUrl(mainImage(p)?.path);
      return { url: `${SITE_URL}/products/${p.id}`, images: image ? [image] : undefined };
    }),
  ];
}
