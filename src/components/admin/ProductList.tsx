"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteProduct, duplicateProduct, setProductPublished } from "@/lib/admin/actions/products";
import { formatPrice } from "@/lib/i18n";
import { mediaUrl } from "@/lib/media";
import { useAdmin } from "./AdminProvider";
import { CategoryOptions, type CatOption } from "./CategoryOptions";
import { ICopy, IEye, IPlus, IStar, ITrash } from "./icons";
import { Badge, ButtonLink, EmptyState, IconButton, Input, PageHeader, Select, Spinner, Toggle, cx } from "./ui";

type Row = {
  id: string;
  name_uz: string;
  name_ru: string;
  price: number | null;
  is_published: boolean;
  is_featured: boolean;
  is_new: boolean;
  category_id: string | null;
  updated_at: string;
  product_images: { id: string; thumb_path: string; sort_order: number }[];
};
type Cat = CatOption;

export function ProductList({
  products,
  categories,
  total,
  page,
  pages,
  filters,
}: {
  products: Row[];
  categories: Cat[];
  total: number;
  page: number;
  pages: number;
  filters: { q: string; c: string; status: string; sort: string };
}) {
  const { t, locale, toast, confirm, errorText } = useAdmin();
  const p = t.products;
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(filters.q);
  const [busy, setBusy] = useState<string | null>(null);
  const [navigating, start] = useTransition();
  const name = (r: { name_uz: string; name_ru: string }) => (locale === "ru" ? r.name_ru || r.name_uz : r.name_uz || r.name_ru);
  const catName = (id: string | null) => {
    const c = categories.find((x) => x.id === id);
    if (!c) return p.noCategory;
    const parent = categories.find((x) => x.id === c.parent_id);
    return parent ? `${name(parent)} › ${name(c)}` : name(c);
  };

  const go = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!("page" in patch)) next.delete("page");
    start(() => router.push(`${pathname}?${next}`));
  };

  async function run<T extends { ok: boolean; error?: string }>(id: string, fn: () => Promise<T>, success?: string) {
    setBusy(id);
    const r = await fn();
    setBusy(null);
    if (!r.ok) return toast("error", errorText(r.error ?? "unknown")), null;
    if (success) toast("success", success);
    router.refresh();
    return r;
  }

  const filtered = filters.q || filters.c || filters.status;

  return (
    <>
      <PageHeader
        title={p.title}
        lead={p.lead}
        actions={<ButtonLink href="/admin/products/new"><IPlus className="h-5 w-5" /> {p.add}</ButtonLink>}
      />

      <div className="mb-5 grid gap-3 rounded-3xl border border-line/70 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[1fr_200px_170px_200px]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            go({ q: q.trim() });
          }}
        >
          <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.common.search} aria-label={t.common.search} />
        </form>
        <Select aria-label={p.category} value={filters.c} onChange={(e) => go({ c: e.target.value })}>
          <option value="">{p.category}: {t.common.all}</option>
          <CategoryOptions categories={categories} />
          <option value="none">{p.noCategory}</option>
        </Select>
        <Select aria-label={p.status} value={filters.status} onChange={(e) => go({ status: e.target.value })}>
          <option value="">{p.status}: {t.common.all}</option>
          <option value="published">{t.common.published}</option>
          <option value="draft">{t.common.draft}</option>
        </Select>
        <Select aria-label={p.sort} value={filters.sort} onChange={(e) => go({ sort: e.target.value })}>
          <option value="newest">{p.sortNewest}</option>
          <option value="oldest">{p.sortOldest}</option>
          <option value="name">{p.sortName}</option>
          <option value="updated">{p.sortUpdated}</option>
          <option value="price_asc">{p.sortPriceAsc}</option>
          <option value="price_desc">{p.sortPriceDesc}</option>
        </Select>
      </div>

      <div className="mb-3 flex items-center gap-3 text-[0.88rem] text-muted">
        {p.count(total)} {navigating && <Spinner className="h-4 w-4" />}
      </div>

      {products.length === 0 ? (
        filtered ? (
          <EmptyState title={p.noResults} />
        ) : (
          <EmptyState title={p.empty} lead={p.emptyLead} action={<ButtonLink href="/admin/products/new"><IPlus className="h-5 w-5" /> {p.add}</ButtonLink>} />
        )
      ) : (
        <ul className={cx("divide-y divide-line overflow-hidden rounded-3xl border border-line/70 bg-white", navigating && "opacity-60")}>
          {products.map((r) => {
            const img = [...r.product_images].sort((a, b) => a.sort_order - b.sort_order)[0];
            return (
              <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-3 sm:p-4">
                <Link href={`/admin/products/${r.id}`} className="flex min-w-0 flex-1 basis-[260px] items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-stone">
                    {img ? <Image src={mediaUrl(img.thumb_path)!} alt="" fill sizes="64px" className="object-cover" /> : <span className="grid h-full place-items-center px-1 text-center text-[0.65rem] text-muted">{p.noPhoto}</span>}
                  </div>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate font-medium">
                      {r.is_featured && <IStar className="h-4 w-4 shrink-0 fill-amber-400 text-amber-500" aria-label={p.featured} />}
                      {r.is_new && <Badge tone="blue">{p.isNew}</Badge>}
                      <span className="truncate">{name(r)}</span>
                    </p>
                    <p className="mt-0.5 truncate text-[0.82rem] text-muted">
                      {catName(r.category_id)} · {r.product_images.length} {p.photos} · {r.price != null ? formatPrice(r.price, locale) : "—"}
                    </p>
                  </div>
                </Link>
                <div className="flex items-center gap-3">
                  <Badge tone={r.is_published ? "green" : "amber"}>{r.is_published ? t.common.published : t.common.draft}</Badge>
                  <Toggle
                    label=""
                    ariaLabel={t.common.published}
                    checked={r.is_published}
                    disabled={busy === r.id}
                    onChange={(v) => run(r.id, () => setProductPublished(r.id, v), v ? t.common.published : t.common.draft)}
                  />
                  <div className="flex items-center">
                    <Link href={`/admin/products/${r.id}/preview`} aria-label={t.common.preview} title={t.common.preview} className="grid h-9 w-9 place-items-center rounded-full hover:bg-stone">
                      <IEye className="h-5 w-5" />
                    </Link>
                    <IconButton
                      label={p.duplicate}
                      disabled={busy === r.id}
                      onClick={async () => {
                        const res = await run(r.id, () => duplicateProduct(r.id, p.copySuffix), p.duplicated);
                        if (res && "id" in res) router.push(`/admin/products/${res.id}`);
                      }}
                    >
                      <ICopy className="h-5 w-5" />
                    </IconButton>
                    <IconButton
                      label={t.common.delete}
                      className="hover:bg-red-50 hover:text-red-700"
                      disabled={busy === r.id}
                      onClick={async () => {
                        const ok = await confirm({ title: p.deleteTitle, text: `${p.deleteText(name(r))} ${t.common.irreversible}`, confirm: t.common.delete, danger: true });
                        if (ok) run(r.id, () => deleteProduct(r.id), t.common.deleted);
                      }}
                    >
                      {busy === r.id ? <Spinner className="h-4 w-4" /> : <ITrash className="h-5 w-5" />}
                    </IconButton>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {pages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-3" aria-label="pagination">
          <button type="button" disabled={page <= 1} onClick={() => go({ page: String(page - 1) })} className="h-10 rounded-full border border-line bg-white px-4 disabled:opacity-40">
            {t.common.prev}
          </button>
          <span className="text-[0.88rem] text-muted">{t.common.page(page, pages)}</span>
          <button type="button" disabled={page >= pages} onClick={() => go({ page: String(page + 1) })} className="h-10 rounded-full border border-line bg-white px-4 disabled:opacity-40">
            {t.common.next}
          </button>
        </nav>
      )}
    </>
  );
}
