"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { deleteProduct, duplicateProduct, saveProduct, type ProductInput } from "@/lib/admin/actions/products";
import type { Product, ProductImage } from "@/lib/types";
import { useAdmin } from "./AdminProvider";
import { CategoryOptions, useLocName, type CatOption } from "./CategoryOptions";
import { ICopy, IEye, ITrash } from "./icons";
import { ProductImages } from "./ProductImages";
import { Badge, Bilingual, Button, Card, Field, Input, PageHeader, Select, Textarea, Toggle } from "./ui";

type VideoOption = { id: string; title_uz: string; title_ru: string; is_published: boolean };

// Fixed zone and locale so the server and the browser render the same text.
const when = (iso: string) =>
  new Intl.DateTimeFormat("ru-RU", { timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

const empty: ProductInput = {
  name_uz: "",
  name_ru: "",
  description_uz: "",
  description_ru: "",
  category_id: null,
  price: "",
  is_published: false,
  is_featured: false,
  is_new: false,
  show_on_home: false,
  availability: "available",
  video_id: null,
};

function fromProduct(p: Product): ProductInput {
  return {
    name_uz: p.name_uz,
    name_ru: p.name_ru,
    description_uz: p.description_uz,
    description_ru: p.description_ru,
    category_id: p.category_id,
    price: p.price == null ? "" : String(p.price),
    is_published: p.is_published,
    is_featured: p.is_featured,
    is_new: p.is_new,
    show_on_home: p.show_on_home,
    availability: p.availability,
    video_id: p.video_id,
  };
}

export function ProductForm({
  product,
  images = [],
  categories,
  videos,
}: {
  product?: Product;
  images?: ProductImage[];
  categories: CatOption[];
  videos: VideoOption[];
}) {
  const { t, toast, confirm, errorText } = useAdmin();
  const p = t.products;
  const router = useRouter();
  const name = useLocName();
  const initial = useMemo(() => (product ? fromProduct(product) : empty), [product]);
  const [form, setForm] = useState<ProductInput>(initial);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photoCount, setPhotoCount] = useState(images.length);
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const set = <K extends keyof ProductInput>(k: K, v: ProductInput[K]) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save() {
    setError(null);
    if (!form.name_uz.trim() && !form.name_ru.trim()) return setError(t.errors.name);
    setSaving(true);
    const r = await saveProduct(product?.id ?? null, form);
    setSaving(false);
    if (!r.ok) return setError(errorText(r.error));
    if (!product) {
      toast("success", p.created);
      router.replace(`/admin/products/${r.id}`);
    } else {
      toast("success", p.saved);
      router.refresh();
    }
  }

  async function remove() {
    if (!product) return;
    const ok = await confirm({ title: p.deleteTitle, text: `${p.deleteText(name(product))} ${t.common.irreversible}`, confirm: t.common.delete, danger: true });
    if (!ok) return;
    setBusy(true);
    const r = await deleteProduct(product.id);
    setBusy(false);
    if (!r.ok) return toast("error", errorText(r.error));
    toast("success", t.common.deleted);
    router.replace("/admin/products");
  }

  async function duplicate() {
    if (!product) return;
    setBusy(true);
    const r = await duplicateProduct(product.id, p.copySuffix);
    setBusy(false);
    if (!r.ok) return toast("error", errorText(r.error));
    toast("success", p.duplicated);
    router.push(`/admin/products/${r.id}`);
  }

  return (
    <>
      <PageHeader
        title={product ? name(product) || p.editTitle : p.newTitle}
        lead={product ? undefined : p.newLead}
        back={{ href: "/admin/products", label: p.title }}
        actions={
          product && (
            <>
              <Link href={`/admin/products/${product.id}/preview`} className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-5 text-[0.92rem] font-medium hover:border-graphite">
                <IEye className="h-5 w-5" /> {t.common.preview}
              </Link>
              <Button variant="secondary" onClick={duplicate} disabled={busy}>
                <ICopy className="h-5 w-5" /> {p.duplicate}
              </Button>
              <Button variant="danger" onClick={remove} disabled={busy}>
                <ITrash className="h-5 w-5" /> {t.common.delete}
              </Button>
            </>
          )
        }
      />

      <div className="grid gap-6 pb-28 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title={p.details}>
            <div className="grid gap-5">
              <Bilingual>
                <Field label={p.nameUz}>{(id) => <Input id={id} value={form.name_uz} maxLength={200} onChange={(e) => set("name_uz", e.target.value)} />}</Field>
                <Field label={p.nameRu}>{(id) => <Input id={id} value={form.name_ru} maxLength={200} onChange={(e) => set("name_ru", e.target.value)} />}</Field>
              </Bilingual>
              <Bilingual>
                <Field label={p.descUz} optional={t.common.optional} hint={p.descHint}>
                  {(id) => <Textarea id={id} rows={6} value={form.description_uz} maxLength={5000} onChange={(e) => set("description_uz", e.target.value)} />}
                </Field>
                <Field label={p.descRu} optional={t.common.optional}>
                  {(id) => <Textarea id={id} rows={6} value={form.description_ru} maxLength={5000} onChange={(e) => set("description_ru", e.target.value)} />}
                </Field>
              </Bilingual>
              <div className="grid gap-5 md:grid-cols-2">
                <Field label={p.categoryPick}>
                  {(id) => (
                    <Select id={id} value={form.category_id ?? ""} onChange={(e) => set("category_id", e.target.value || null)}>
                      <option value="">{p.noCategory}</option>
                      <CategoryOptions categories={categories} />
                    </Select>
                  )}
                </Field>
                <Field label={p.price} optional={t.common.optional} hint={p.priceHint}>
                  {(id) => <Input id={id} inputMode="decimal" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="125 000" />}
                </Field>
                <Field label={p.availability} hint={p.availabilityHint}>
                  {(id) => (
                    <Select id={id} value={form.availability} onChange={(e) => set("availability", e.target.value as ProductInput["availability"])}>
                      <option value="available">{p.avail.available}</option>
                      <option value="out_of_stock">{p.avail.out_of_stock}</option>
                      <option value="hidden">{p.avail.hidden}</option>
                    </Select>
                  )}
                </Field>
                <Field label={p.video} optional={t.common.optional} hint={p.videoHint}>
                  {(id) => (
                    <Select id={id} value={form.video_id ?? ""} onChange={(e) => set("video_id", e.target.value || null)}>
                      <option value="">{p.videoNone}</option>
                      {videos.map((v) => (
                        <option key={v.id} value={v.id}>
                          {(name({ name_uz: v.title_uz, name_ru: v.title_ru }) || "—") + (v.is_published ? "" : ` (${t.common.draft})`)}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
              </div>
            </div>
          </Card>

          {product ? (
            <ProductImages productId={product.id} initial={images} onChange={setPhotoCount} />
          ) : (
            <Card title={p.images}>
              <p className="text-[0.92rem] text-muted">{p.newLead}</p>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card title={p.flags}>
            <div className="grid gap-5">
              <Toggle checked={form.is_published} onChange={(v) => set("is_published", v)} label={t.common.published} hint={p.publishedHint} />
              {form.is_published && product && photoCount === 0 && <p className="rounded-2xl bg-amber-50 px-3 py-2 text-[0.82rem] text-amber-900">{p.publishNoPhoto}</p>}
              <Toggle checked={form.is_new} onChange={(v) => set("is_new", v)} label={p.isNew} hint={p.isNewHint} />
              <Toggle checked={form.is_featured} onChange={(v) => set("is_featured", v)} label={p.featured} hint={p.featuredHint} />
              <Toggle checked={form.show_on_home} onChange={(v) => set("show_on_home", v)} label={p.showOnHome} hint={p.showOnHomeHint} />
            </div>
          </Card>
          {product && (
            <Card>
              <dl className="grid gap-2 text-[0.85rem]">
                <div className="flex justify-between gap-3"><dt className="text-muted">{t.common.created}</dt><dd>{when(product.created_at)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted">{t.common.updated}</dt><dd>{when(product.updated_at)}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-muted">{p.status}</dt><dd><Badge tone={product.is_published ? "green" : "amber"}>{product.is_published ? t.common.published : t.common.draft}</Badge></dd></div>
              </dl>
            </Card>
          )}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur lg:left-[264px]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-end gap-3 px-4 py-3 sm:px-6 lg:px-10">
          {error && <p role="alert" className="mr-auto text-[0.88rem] text-red-600">{error}</p>}
          {!error && dirty && <p className="mr-auto text-[0.85rem] text-amber-700">{t.common.unsaved}</p>}
          <Button onClick={save} loading={saving} disabled={!dirty && !!product}>
            {saving ? t.common.saving : product ? t.common.save : p.saveContinue}
          </Button>
        </div>
      </div>
    </>
  );
}
