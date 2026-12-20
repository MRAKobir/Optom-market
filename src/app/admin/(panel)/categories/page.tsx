import { CategoryManager } from "@/components/admin/CategoryManager";
import { requireAdmin } from "@/lib/admin/auth";
import type { Category } from "@/lib/types";

export default async function AdminCategories() {
  const { sb } = await requireAdmin();
  const [{ data: categories, error }, { data: products }] = await Promise.all([
    sb.from("categories").select("*").order("sort_order").order("created_at"),
    sb.from("products").select("category_id").limit(10000),
  ]);
  if (error) throw new Error(error.message);
  const counts: Record<string, number> = {};
  for (const p of products ?? []) if (p.category_id) counts[p.category_id] = (counts[p.category_id] ?? 0) + 1;
  return <CategoryManager categories={(categories ?? []) as Category[]} counts={counts} />;
}
