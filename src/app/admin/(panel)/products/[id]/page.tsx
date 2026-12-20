import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin/auth";
import type { Product, ProductImage } from "@/lib/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditProduct({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { sb } = await requireAdmin();
  const [{ data: product }, { data: categories }, { data: videos }] = await Promise.all([
    sb.from("products").select("*, product_images(*)").eq("id", id).maybeSingle(),
    sb.from("categories").select("id,name_uz,name_ru,parent_id").order("sort_order"),
    sb.from("videos").select("id,title_uz,title_ru,is_published").order("sort_order"),
  ]);
  if (!product) notFound();
  const { product_images, ...row } = product as Product & { product_images: ProductImage[] };
  // key: a fresh form after duplicate/navigation between products
  return <ProductForm key={row.id + row.updated_at} product={row} images={product_images} categories={categories ?? []} videos={videos ?? []} />;
}
