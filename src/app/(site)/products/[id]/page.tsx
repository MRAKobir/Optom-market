import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/ProductDetail";
import { getProduct, getProducts } from "@/lib/data";
import { mediaUrl } from "@/lib/media";
import { mainImage } from "@/lib/types";

export const revalidate = 3600;

// Pages are generated on first visit and then cached (ISR).
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/products/[id]">): Promise<Metadata> {
  const { id } = await params;
  const p = await getProduct(id);
  if (!p) return {};
  const img = mainImage(p);
  return {
    title: p.name_uz || p.name_ru,
    description: (p.description_uz || p.description_ru).slice(0, 160) || undefined,
    openGraph: img ? { images: [{ url: mediaUrl(img.path)!, width: img.width, height: img.height }] } : undefined,
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[id]">) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();
  const related = product.category_id
    ? (await getProducts()).filter((p) => p.category_id === product.category_id && p.id !== product.id).slice(0, 4)
    : [];
  return <ProductDetail product={product} related={related} />;
}
