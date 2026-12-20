import { ProductList } from "@/components/admin/ProductList";
import { requireAdmin } from "@/lib/admin/auth";

const PER_PAGE = 30;
const SORTS = {
  newest: ["created_at", false],
  oldest: ["created_at", true],
  name: ["name_uz", true],
  updated: ["updated_at", false],
  price_asc: ["price", true],
  price_desc: ["price", false],
} as const;

export default async function AdminProducts({ searchParams }: PageProps<"/admin/products">) {
  const { sb } = await requireAdmin();
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  // Strip characters that have meaning in PostgREST filter syntax.
  const q = one(sp.q).replace(/[,()%*\\"'.:]/g, " ").trim().slice(0, 80);
  const category = one(sp.c);
  const status = one(sp.status);
  const sort = (one(sp.sort) in SORTS ? one(sp.sort) : "newest") as keyof typeof SORTS;
  const page = Math.max(1, Number.parseInt(one(sp.page)) || 1);

  let query = sb
    .from("products")
    .select("id,name_uz,name_ru,price,is_published,is_featured,is_new,category_id,updated_at,product_images(id,thumb_path,sort_order)", { count: "exact" });
  if (q) query = query.or(`name_uz.ilike.%${q}%,name_ru.ilike.%${q}%`);
  const { data: categories } = await sb.from("categories").select("id,name_uz,name_ru,parent_id").order("sort_order");
  if (category === "none") query = query.is("category_id", null);
  else if (/^[0-9a-f-]{36}$/.test(category)) {
    // A department includes its subcategories.
    const ids = [category, ...(categories ?? []).filter((c) => c.parent_id === category).map((c) => c.id)];
    query = query.in("category_id", ids);
  }
  if (status === "published") query = query.eq("is_published", true);
  if (status === "draft") query = query.eq("is_published", false);
  const [col, asc] = SORTS[sort];
  query = query.order(col, { ascending: asc, nullsFirst: false }).order("id");
  const from = (page - 1) * PER_PAGE;

  const { data, count, error } = await query.range(from, from + PER_PAGE - 1);
  if (error) throw new Error(error.message);

  return (
    <ProductList
      products={data ?? []}
      categories={categories ?? []}
      total={count ?? 0}
      page={page}
      pages={Math.max(1, Math.ceil((count ?? 0) / PER_PAGE))}
      filters={{ q: one(sp.q), c: category, status, sort }}
    />
  );
}
