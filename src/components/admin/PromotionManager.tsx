"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deletePromotion, movePromotion, savePromotion, setPromotionPublished, type PromotionInput } from "@/lib/admin/actions/promotions";
import { mediaUrl } from "@/lib/media";
import type { Promotion } from "@/lib/types";
import { useAdmin } from "./AdminProvider";
import { CategoryOptions, type CatOption } from "./CategoryOptions";
import { IDown, IPlus, ITag, ITrash, IUp } from "./icons";
import { ImageField, useDraftUploads } from "./ImageField";
import { Panel } from "./Panel";
import { Badge, Bilingual, Button, EmptyState, Field, IconButton, Input, PageHeader, Select, Spinner, Textarea, Toggle } from "./ui";

const blank: PromotionInput = { title_uz: "", title_ru: "", text_uz: "", text_ru: "", image_path: null, category_id: null, starts_on: "", ends_on: "", is_published: false };

export function PromotionManager({ promotions, categories, today }: { promotions: Promotion[]; categories: CatOption[]; today: string }) {
  const { t, locale, toast, confirm, errorText } = useAdmin();
  const pr = t.promotions;
  const router = useRouter();
  const uploads = useDraftUploads();
  const [editing, setEditing] = useState<{ id: string | null; form: PromotionInput } | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const title = (x: { title_uz: string; title_ru: string }) => (locale === "ru" ? x.title_ru || x.title_uz : x.title_uz || x.title_ru);

  const open = (p: Promotion | null) => {
    setError(null);
    setEditing({
      id: p?.id ?? null,
      form: p
        ? { title_uz: p.title_uz, title_ru: p.title_ru, text_uz: p.text_uz, text_ru: p.text_ru, image_path: p.image_path, category_id: p.category_id, starts_on: p.starts_on ?? "", ends_on: p.ends_on ?? "", is_published: p.is_published }
        : blank,
    });
  };
  const close = () => {
    uploads.discardAll();
    setEditing(null);
  };
  const set = <K extends keyof PromotionInput>(k: K, v: PromotionInput[K]) => setEditing((e) => (e ? { ...e, form: { ...e.form, [k]: v } } : e));

  async function save() {
    if (!editing) return;
    const f = editing.form;
    if (!f.title_uz.trim() && !f.title_ru.trim()) return setError(t.errors.name);
    if (f.starts_on && f.ends_on && f.starts_on > f.ends_on) return setError(t.errors.dates);
    setSaving(true);
    setError(null);
    const r = await savePromotion(editing.id, f);
    setSaving(false);
    if (!r.ok) return setError(errorText(r.error));
    uploads.settle([f.image_path]);
    toast("success", editing.id ? t.common.saved : pr.created);
    setEditing(null);
    router.refresh();
  }

  async function run(id: string, fn: () => Promise<{ ok: boolean; error?: string }>, ok?: string) {
    setBusy(id);
    const r = await fn();
    setBusy(null);
    if (!r.ok) return toast("error", errorText(r.error ?? "unknown"));
    if (ok) toast("success", ok);
    router.refresh();
  }

  const status = (p: Promotion) => {
    if (!p.is_published) return <Badge tone="amber">{t.common.draft}</Badge>;
    if (p.ends_on && p.ends_on < today) return <Badge tone="neutral">{pr.expired}</Badge>;
    if (p.starts_on && p.starts_on > today) return <Badge tone="blue">{pr.scheduled}</Badge>;
    return <Badge tone="green">{pr.live}</Badge>;
  };

  const e = editing;
  return (
    <>
      <PageHeader title={pr.title} lead={pr.lead} actions={<Button onClick={() => open(null)}><IPlus className="h-5 w-5" /> {pr.add}</Button>} />
      {promotions.length === 0 ? (
        <EmptyState title={pr.empty} lead={pr.emptyLead} action={<Button onClick={() => open(null)}><IPlus className="h-5 w-5" /> {pr.add}</Button>} />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line/70 bg-white">
          {promotions.map((p, i) => {
            const img = mediaUrl(p.image_path);
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-3 sm:p-4">
                <button type="button" onClick={() => open(p)} className="flex min-w-0 flex-1 basis-[260px] items-center gap-4 text-left">
                  <div className="relative grid h-14 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-cobalt-mist text-cobalt">
                    {img ? <Image src={img} alt="" fill sizes="80px" className="object-cover" /> : <ITag className="h-6 w-6" />}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{title(p)}</p>
                    <p className="truncate text-[0.8rem] text-muted">{[p.starts_on, p.ends_on].filter(Boolean).join(" → ") || "—"}</p>
                  </div>
                </button>
                <div className="flex items-center gap-2">
                  {status(p)}
                  <Toggle label="" ariaLabel={t.common.published} checked={p.is_published} disabled={!!busy} onChange={(v) => run(p.id, () => setPromotionPublished(p.id, v))} />
                  <IconButton label={t.common.moveUp} disabled={i === 0 || !!busy} onClick={() => run(p.id, () => movePromotion(p.id, -1))}><IUp className="h-4 w-4" /></IconButton>
                  <IconButton label={t.common.moveDown} disabled={i === promotions.length - 1 || !!busy} onClick={() => run(p.id, () => movePromotion(p.id, 1))}><IDown className="h-4 w-4" /></IconButton>
                  <Button variant="ghost" size="sm" onClick={() => open(p)}>{t.common.edit}</Button>
                  <IconButton
                    label={t.common.delete}
                    disabled={!!busy}
                    className="hover:bg-red-50 hover:text-red-700"
                    onClick={async () => {
                      const ok = await confirm({ title: pr.deleteTitle, text: t.common.irreversible, confirm: t.common.delete, danger: true });
                      if (ok) run(p.id, () => deletePromotion(p.id), t.common.deleted);
                    }}
                  >
                    {busy === p.id ? <Spinner className="h-4 w-4" /> : <ITrash className="h-4 w-4" />}
                  </IconButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {e && (
        <Panel
          title={e.id ? pr.editTitle : pr.add}
          onClose={close}
          footer={
            <>
              <Button variant="secondary" onClick={close}>{t.common.cancel}</Button>
              <Button onClick={save} loading={saving}>{saving ? t.common.saving : t.common.save}</Button>
            </>
          }
        >
          <div className="grid gap-5">
            <Bilingual>
              <Field label={pr.titleUz}>{(id) => <Input id={id} value={e.form.title_uz} maxLength={200} onChange={(ev) => set("title_uz", ev.target.value)} />}</Field>
              <Field label={pr.titleRu}>{(id) => <Input id={id} value={e.form.title_ru} maxLength={200} onChange={(ev) => set("title_ru", ev.target.value)} />}</Field>
            </Bilingual>
            <Bilingual>
              <Field label={pr.textUz} optional={t.common.optional}>{(id) => <Textarea id={id} value={e.form.text_uz} maxLength={2000} onChange={(ev) => set("text_uz", ev.target.value)} />}</Field>
              <Field label={pr.textRu} optional={t.common.optional}>{(id) => <Textarea id={id} value={e.form.text_ru} maxLength={2000} onChange={(ev) => set("text_ru", ev.target.value)} />}</Field>
            </Bilingual>
            <ImageField label={pr.image} value={e.form.image_path} onChange={(p) => set("image_path", p)} folder="promotions" track={uploads.track} frame="aspect-[16/9]" />
            <Field label={pr.category} hint={pr.categoryHint} optional={t.common.optional}>
              {(id) => (
                <Select id={id} value={e.form.category_id ?? ""} onChange={(ev) => set("category_id", ev.target.value || null)}>
                  <option value="">—</option>
                  <CategoryOptions categories={categories.filter((c) => !c.parent_id)} />
                </Select>
              )}
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={pr.starts} optional={t.common.optional}>{(id) => <Input id={id} type="date" value={e.form.starts_on} onChange={(ev) => set("starts_on", ev.target.value)} />}</Field>
              <Field label={pr.ends} optional={t.common.optional}>{(id) => <Input id={id} type="date" value={e.form.ends_on} onChange={(ev) => set("ends_on", ev.target.value)} />}</Field>
            </div>
            <p className="-mt-2 text-[0.8rem] text-muted">{pr.datesHint}</p>
            <Toggle checked={e.form.is_published} onChange={(v) => set("is_published", v)} label={t.common.published} />
            {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-[0.9rem] text-red-700">{error}</p>}
          </div>
        </Panel>
      )}
    </>
  );
}
