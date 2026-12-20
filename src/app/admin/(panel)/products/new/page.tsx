import { ProductForm } from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/admin/auth";

export default async function NewProduct() {
  const { sb } = await requireAdmin();
  const [{ data: categories }, { data: videos }] = await Promise.all([
    sb.from("categories").select("id,name_uz,name_ru,parent_id").order("sort_order"),
    sb.from("videos").select("id,title_uz,title_ru,is_published").order("sort_order"),
  ]);
  return <ProductForm categories={categories ?? []} videos={videos ?? []} />;
}
