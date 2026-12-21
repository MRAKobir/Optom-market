"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { deleteCategory, moveCategory, saveCategory, setCategoryActive, type CategoryInput } from "@/lib/admin/actions/categories";
import { mediaUrl } from "@/lib/media";
import type { Category } from "@/lib/types";
import { useAdmin } from "./AdminProvider";
import { CategoryOptions, useLocName } from "./CategoryOptions";
import { IDown, IPlus, ITrash, IUp } from "./icons";
import { ImageField, useDraftUploads } from "./ImageField";
import { Panel } from "./Panel";
import { Badge, Bilingual, Button, EmptyState, Field, IconButton, Input, PageHeader, Select, Spinner, Toggle, cx } from "./ui";

// Uzbek/Russian → Latin slug suggestion for new categories.
const RU: Record<string, string> = { а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"e",ж:"zh",з:"z",и:"i",й:"y",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"h",ц:"ts",ч:"ch",ш:"sh",щ:"sch",ъ:"",ы:"y",ь:"",э:"e",ю:"yu",я:"ya",ў:"o",қ:"q",ғ:"g",ҳ:"h" };
function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[ʻʼ‘’`´']/g, "")
    .split("")
    .map((ch) => RU[ch] ?? ch)
    .join("")
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

type Editing = { id: string | null; form: CategoryInput; initialImage: string | null; hasChildren: boolean };

export function CategoryManager({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const { t, toast, confirm, errorText } = useAdmin();
  const c = t.categories;
  const router = useRouter();
  const name = useLocName();
  const [editing, setEditing] = useState<Editing | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const uploads = useDraftUploads();
  const moveTarget = useRef<string>("none");

  const depts = categories.filter((x) => !x.parent_id);
  const subsOf = (id: string) => categories.filter((x) => x.parent_id === id);

  const open = (cat: Category | null, parent: string | null = null) => {
    setError(null);
    setSlugTouched(!!cat);
    setEditing({
      id: cat?.id ?? null,
      initialImage: cat?.image_path ?? null,
      hasChildren: cat ? subsOf(cat.id).length > 0 : false,
      form: {
        name_uz: cat?.name_uz ?? "",
        name_ru: cat?.name_ru ?? "",
        slug: cat?.slug ?? "",
        is_active: cat?.is_active ?? true,
        image_path: cat?.image_path ?? null,
        parent_id: cat ? cat.parent_id : parent,
        phone: cat?.phone ?? "",
      },
    });
  };

  const close = () => {
    uploads.discardAll();
    setEditing(null);
  };

  const set = <K extends keyof CategoryInput>(k: K, v: CategoryInput[K]) =>
    setEditing((e) => {
      if (!e) return e;
      const form = { ...e.form, [k]: v };
      if (k === "name_uz" && !slugTouched) form.slug = slugify(String(v));
      return { ...e, form };
    });

  async function save() {
    if (!editing) return;
    setSaving(true);
    setError(null);
    const r = await saveCategory(editing.id, editing.form);
    setSaving(false);
    if (!r.ok) return setError(errorText(r.error));
    uploads.settle([editing.form.image_path]);
    toast("success", editing.id ? t.common.saved : c.created);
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

  async function remove(cat: Category) {
    if (subsOf(cat.id).length) return toast("error", t.errors.hasChildren);
    const n = counts[cat.id] ?? 0;
    moveTarget.current = "none";
    const ok = await confirm({
      title: c.deleteTitle,
      text: n ? c.deleteMove(n) : `${c.deleteEmpty} ${t.common.irreversible}`,
      confirm: t.common.delete,
      danger: true,
      body: n ? (
        <div className="mt-4">
          <Field label={c.moveTo}>
            {(id) => (
              <Select id={id} defaultValue="none" onChange={(e) => (moveTarget.current = e.target.value)}>
                <option value="none">{c.moveNone}</option>
                <CategoryOptions categories={categories} exclude={cat.id} />
              </Select>
            )}
          </Field>
        </div>
      ) : undefined,
    });
    if (!ok) return;
    const target = n ? (moveTarget.current === "none" ? null : moveTarget.current) : undefined;
    run(cat.id, () => deleteCategory(cat.id, target), t.common.deleted);
  }

  const row = (cat: Category, siblings: Category[], i: number, sub = false) => {
    const img = mediaUrl(cat.image_path);
    const kids = subsOf(cat.id);
    return (
      <div className={cx("flex flex-wrap items-center gap-x-4 gap-y-3 p-3 sm:p-4", sub && "bg-paper/60 pl-6 sm:pl-12")}>
        <button type="button" onClick={() => open(cat)} className="flex min-w-0 flex-1 basis-[240px] items-center gap-4 text-left">
          <div className={cx("relative shrink-0 overflow-hidden rounded-2xl bg-stone", sub ? "h-11 w-11" : "h-14 w-14")}>
            {img && <Image src={img} alt="" fill sizes="56px" className="object-cover" />}
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium">{name(cat)}</p>
            <p className="truncate text-[0.8rem] text-muted">
              /products/{cat.parent_id ? `${categories.find((d) => d.id === cat.parent_id)?.slug}?s=${cat.slug}` : cat.slug} · {c.products(counts[cat.id] ?? 0)}
              {kids.length > 0 && ` · ${c.hasChildren(kids.length)}`}
            </p>
          </div>
        </button>
        <div className="flex items-center gap-2">
          {!cat.is_active && <Badge tone="amber">{t.common.inactive}</Badge>}
          <Toggle label="" ariaLabel={t.common.active} checked={cat.is_active} disabled={busy === cat.id} onChange={(v) => run(cat.id, () => setCategoryActive(cat.id, v))} />
          <IconButton label={t.common.moveUp} disabled={i === 0 || !!busy} onClick={() => run(cat.id, () => moveCategory(cat.id, -1))}><IUp className="h-4 w-4" /></IconButton>
          <IconButton label={t.common.moveDown} disabled={i === siblings.length - 1 || !!busy} onClick={() => run(cat.id, () => moveCategory(cat.id, 1))}><IDown className="h-4 w-4" /></IconButton>
          <Button variant="ghost" size="sm" onClick={() => open(cat)}>{t.common.edit}</Button>
          <IconButton label={t.common.delete} disabled={!!busy} onClick={() => remove(cat)} className="hover:bg-red-50 hover:text-red-700">
            {busy === cat.id ? <Spinner className="h-4 w-4" /> : <ITrash className="h-4 w-4" />}
          </IconButton>
        </div>
      </div>
    );
  };

  const e = editing;
  return (
    <>
      <PageHeader title={c.title} lead={c.lead} actions={<Button onClick={() => open(null)}><IPlus className="h-5 w-5" /> {c.add}</Button>} />
      {depts.length === 0 ? (
        <EmptyState title={c.empty} action={<Button onClick={() => open(null)}><IPlus className="h-5 w-5" /> {c.add}</Button>} />
      ) : (
        <ul className="space-y-3">
          {depts.map((d, i) => {
            const subs = subsOf(d.id);
            return (
              <li key={d.id} className="overflow-hidden rounded-3xl border border-line/70 bg-white">
                {row(d, depts, i)}
                {subs.length > 0 && (
                  <ul className="divide-y divide-line border-t border-line">
                    {subs.map((s, j) => <li key={s.id}>{row(s, subs, j, true)}</li>)}
                  </ul>
                )}
                <div className="border-t border-line/70 px-4 py-2 sm:pl-12">
                  <button type="button" onClick={() => open(null, d.id)} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[0.85rem] text-cobalt hover:bg-cobalt-mist">
                    <IPlus className="h-4 w-4" /> {c.addSub}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {e && (
        <Panel
          title={e.id ? c.editTitle : e.form.parent_id ? c.newSubTitle : c.newTitle}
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
              <Field label={c.nameUz}>{(id) => <Input id={id} value={e.form.name_uz} maxLength={120} onChange={(ev) => set("name_uz", ev.target.value)} autoFocus />}</Field>
              <Field label={c.nameRu}>{(id) => <Input id={id} value={e.form.name_ru} maxLength={120} onChange={(ev) => set("name_ru", ev.target.value)} />}</Field>
            </Bilingual>
            <Field label={c.slug} hint={c.slugHint}>
              {(id) => (
                <Input
                  id={id}
                  value={e.form.slug}
                  maxLength={60}
                  onChange={(ev) => {
                    setSlugTouched(true);
                    set("slug", ev.target.value.toLowerCase());
                  }}
                />
              )}
            </Field>
            <Field label={c.parent} hint={e.hasChildren ? c.parentLocked : c.parentHint}>
              {(id) => (
                <Select id={id} value={e.form.parent_id ?? ""} disabled={e.hasChildren} onChange={(ev) => set("parent_id", ev.target.value || null)}>
                  <option value="">{c.parentNone}</option>
                  {depts.filter((d) => d.id !== e.id).map((d) => (
                    <option key={d.id} value={d.id}>{c.parentIn(name(d))}</option>
                  ))}
                </Select>
              )}
            </Field>
            {!e.form.parent_id && (
              <Field label={c.phone} hint={c.phoneHint} optional={t.common.optional}>
                {(id) => <Input id={id} type="tel" value={e.form.phone} maxLength={25} placeholder="+998 90 123 45 67" onChange={(ev) => set("phone", ev.target.value)} />}
              </Field>
            )}
            <ImageField label={c.image} hint={c.imageHint} value={e.form.image_path} onChange={(p) => set("image_path", p)} folder="categories" track={uploads.track} max={1400} frame="aspect-[4/5]" />
            <Toggle checked={e.form.is_active} onChange={(v) => set("is_active", v)} label={t.common.active} hint={c.activeHint} />
            {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-[0.9rem] text-red-700">{error}</p>}
          </div>
        </Panel>
      )}
    </>
  );
}
