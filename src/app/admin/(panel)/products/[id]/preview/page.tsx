import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/ProductDetail";
import { ShopProvider } from "@/components/ShopProvider";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminLocale } from "@/lib/admin/locale";
import { adminDicts } from "@/lib/admin/i18n";
import { getSettings } from "@/lib/data";
import type { Category, ProductWithImages, Video } from "@/lib/types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Shows a product (draft or published) exactly as the public page renders it. */
export default async function PreviewProduct({ params }: PageProps<"/admin/products/[id]/preview">) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const { sb } = await requireAdmin();
  const t = adminDicts[await getAdminLocale()].products;
  const [{ data: product }, { data: categories }, settings] = await Promise.all([
    sb.from("products").select("*, product_images(*), video:videos(*)").eq("id", id).maybeSingle(),
    sb.from("categories").select("*").order("sort_order"),
    getSettings(),
  ]);
  if (!product) notFound();
  const p = product as ProductWithImages & { video: Video | null };
  return (
    <div className="-mx-4 -my-6 sm:-mx-6 sm:-my-8 lg:-mx-10 lg:-my-10">
      <div className="sticky top-14 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-cobalt-mist px-4 py-3 sm:px-6 lg:top-0 lg:px-10">
        <div>
          <p className="font-medium text-cobalt">{t.previewBar}</p>
          {!p.is_published && <p className="text-[0.85rem] text-amber-800">{t.previewDraft}</p>}
        </div>
        <Link href={`/admin/products/${p.id}`} className="inline-flex h-10 items-center rounded-full bg-cobalt px-5 text-[0.9rem] font-medium text-white">
          {t.backToEdit}
        </Link>
      </div>
      <div className="bg-paper [&>div]:pt-10">
        <ShopProvider settings={settings} categories={(categories ?? []) as Category[]}>
          <ProductDetail product={p} video={p.video} preview />
        </ShopProvider>
      </div>
    </div>
  );
}
