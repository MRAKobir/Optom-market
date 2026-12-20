import { PromotionManager } from "@/components/admin/PromotionManager";
import { requireAdmin } from "@/lib/admin/auth";
import type { Promotion } from "@/lib/types";

export default async function AdminPromotions() {
  const { sb } = await requireAdmin();
  const [{ data, error }, { data: categories }] = await Promise.all([
    sb.from("promotions").select("*").order("sort_order").order("created_at", { ascending: false }),
    sb.from("categories").select("id,name_uz,name_ru,parent_id").order("sort_order"),
  ]);
  if (error) throw new Error(error.message);
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent" }).format(new Date());
  return <PromotionManager promotions={(data ?? []) as Promotion[]} categories={categories ?? []} today={today} />;
}
