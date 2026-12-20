import { HomepageManager } from "@/components/admin/HomepageManager";
import { requireAdmin } from "@/lib/admin/auth";

export default async function AdminHomepage() {
  const { sb } = await requireAdmin();
  const [{ data: categories }, { data: products, error }] = await Promise.all([
    sb.from("categories").select("id,name_uz,name_ru,parent_id,is_active").order("sort_order"),
    sb
      .from("products")
      .select("id,name_uz,name_ru,category_id,is_published,is_featured,is_new,show_on_home,home_order,created_at,product_images(thumb_path,sort_order)")
      .order("created_at", { ascending: false })
      .order("sort_order", { referencedTable: "product_images" })
      .limit(1, { referencedTable: "product_images" })
      .limit(5000),
  ]);
  if (error) throw new Error(error.message);
  return <HomepageManager categories={categories ?? []} products={products ?? []} />;
}
