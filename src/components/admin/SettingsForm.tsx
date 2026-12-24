"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { saveSettings, type SettingsInput } from "@/lib/admin/actions/settings";
import type { Settings, WhyItem } from "@/lib/types";
import { useAdmin } from "./AdminProvider";
import { IPlus, ITrash } from "./icons";
import { ImageField, useDraftUploads } from "./ImageField";
import { Bilingual, Button, Card, Field, IconButton, Input, PageHeader, Textarea } from "./ui";

const KEYS = [
  "business_name", "logo_path", "phone", "telegram_url", "instagram_url", "maps_url", "address_uz", "address_ru",
  "hours_uz", "hours_ru", "hero_title_uz", "hero_title_ru", "hero_text_uz", "hero_text_ru", "hero_image_path",
  "market1_image_path", "market2_image_path",
  "about_title_uz", "about_title_ru", "about_uz", "about_ru", "why_items",
] as const;

function pick(s: Settings): SettingsInput {
  return Object.fromEntries(KEYS.map((k) => [k, s[k]])) as SettingsInput;
}

export function SettingsForm({ settings }: { settings: Settings }) {
  const { t, toast, errorText } = useAdmin();
  const s = t.settings;
  const router = useRouter();
  const uploads = useDraftUploads();
  const initial = useMemo(() => pick(settings), [settings]);
  const [form, setForm] = useState<SettingsInput>(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  const set = <K extends keyof SettingsInput>(k: K, v: SettingsInput[K]) => setForm((f) => ({ ...f, [k]: v }));
  const text = (k: keyof SettingsInput) => ({ value: String(form[k] ?? ""), onChange: (e: { target: { value: string } }) => set(k, e.target.value as never) });

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const setWhy = (i: number, patch: Partial<WhyItem>) => set("why_items", form.why_items.map((w, j) => (j === i ? { ...w, ...patch } : w)));

  async function save() {
    setSaving(true);
    setError(null);
    const r = await saveSettings(form);
    setSaving(false);
    if (!r.ok) return setError(errorText(r.error));
    uploads.settle([form.logo_path, form.hero_image_path, form.market1_image_path, form.market2_image_path]);
    // The server normalises links (e.g. @name → https://t.me/name).
    setForm(pick(r.settings as Settings));
    toast("success", t.common.saved);
    router.refresh();
  }

  return (
    <>
      <PageHeader title={s.title} lead={s.lead} />
      <div className="grid gap-6 pb-28">
        <Card title={s.business}>
          <div id="business" className="grid scroll-mt-24 gap-5">
            <Field label={s.name}>{(id) => <Input id={id} maxLength={120} {...text("business_name")} />}</Field>
            <ImageField label={s.logo} hint={s.logoHint} value={form.logo_path} onChange={(p) => set("logo_path", p)} folder="site" track={uploads.track} max={800} frame="aspect-[3/2]" contain />
          </div>
        </Card>

        <Card title={s.contacts}>
          <div id="contacts" className="grid scroll-mt-24 gap-5">
            <div className="grid gap-5 md:grid-cols-2">
              <Field label={s.phone} optional={t.common.optional}>{(id) => <Input id={id} type="tel" placeholder="+998 90 123 45 67" {...text("phone")} />}</Field>
              <Field label={s.telegram} optional={t.common.optional}>{(id) => <Input id={id} placeholder="https://t.me/…" {...text("telegram_url")} />}</Field>
              <Field label={s.instagram} optional={t.common.optional}>{(id) => <Input id={id} placeholder="https://instagram.com/…" {...text("instagram_url")} />}</Field>
              <Field label={s.maps} optional={t.common.optional} hint={s.mapsHint}>{(id) => <Input id={id} placeholder="https://maps.app.goo.gl/…" {...text("maps_url")} />}</Field>
            </div>
            <Bilingual>
              <Field label={s.addressUz} optional={t.common.optional}>{(id) => <Textarea id={id} rows={2} maxLength={300} {...text("address_uz")} />}</Field>
              <Field label={s.addressRu} optional={t.common.optional}>{(id) => <Textarea id={id} rows={2} maxLength={300} {...text("address_ru")} />}</Field>
            </Bilingual>
            <Bilingual>
              <Field label={s.hoursUz} optional={t.common.optional} hint={s.hoursHint}>{(id) => <Input id={id} maxLength={300} {...text("hours_uz")} />}</Field>
              <Field label={s.hoursRu} optional={t.common.optional}>{(id) => <Input id={id} maxLength={300} {...text("hours_ru")} />}</Field>
            </Bilingual>
          </div>
        </Card>

        <Card title={s.homepage} lead={s.promoNote}>
          <div id="homepage" className="grid scroll-mt-24 gap-5">
            <Bilingual>
              <Field label={s.heroTitleUz} optional={t.common.optional} hint={s.heroTitleHint}>{(id) => <Input id={id} maxLength={160} {...text("hero_title_uz")} />}</Field>
              <Field label={s.heroTitleRu} optional={t.common.optional}>{(id) => <Input id={id} maxLength={160} {...text("hero_title_ru")} />}</Field>
            </Bilingual>
            <Bilingual>
              <Field label={s.heroTextUz} optional={t.common.optional}>{(id) => <Textarea id={id} rows={3} maxLength={600} {...text("hero_text_uz")} />}</Field>
              <Field label={s.heroTextRu} optional={t.common.optional}>{(id) => <Textarea id={id} rows={3} maxLength={600} {...text("hero_text_ru")} />}</Field>
            </Bilingual>
            <div className="grid gap-5 md:grid-cols-2">
              <ImageField label={s.market1Image} hint={s.marketImageHint} value={form.market1_image_path} onChange={(p) => set("market1_image_path", p)} folder="site" track={uploads.track} frame="aspect-[30/19]" />
              <ImageField label={s.market2Image} hint={s.marketImageHint} value={form.market2_image_path} onChange={(p) => set("market2_image_path", p)} folder="site" track={uploads.track} frame="aspect-[30/19]" />
            </div>
            <ImageField label={s.heroImage} hint={s.heroImageHint} value={form.hero_image_path} onChange={(p) => set("hero_image_path", p)} folder="site" track={uploads.track} frame="aspect-[16/10]" />
          </div>
        </Card>

        <Card title={s.about} lead={s.marketPhotos}>
          <div id="about" className="grid scroll-mt-24 gap-5">
            <Bilingual>
              <Field label={s.aboutTitleUz} optional={t.common.optional}>{(id) => <Input id={id} maxLength={160} {...text("about_title_uz")} />}</Field>
              <Field label={s.aboutTitleRu} optional={t.common.optional}>{(id) => <Input id={id} maxLength={160} {...text("about_title_ru")} />}</Field>
            </Bilingual>
            <Bilingual>
              <Field label={s.aboutUz} optional={t.common.optional}>{(id) => <Textarea id={id} rows={8} maxLength={6000} {...text("about_uz")} />}</Field>
              <Field label={s.aboutRu} optional={t.common.optional}>{(id) => <Textarea id={id} rows={8} maxLength={6000} {...text("about_ru")} />}</Field>
            </Bilingual>
          </div>
        </Card>

        <Card title={s.why} lead={s.whyLead}>
          <ol className="grid gap-4">
            {form.why_items.map((w, i) => (
              <li key={i} className="rounded-2xl border border-line/70 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[0.85rem] font-medium text-muted">{i + 1}</span>
                  <IconButton label={t.common.delete} onClick={() => set("why_items", form.why_items.filter((_, j) => j !== i))} className="hover:bg-red-50 hover:text-red-700"><ITrash className="h-4 w-4" /></IconButton>
                </div>
                <div className="grid gap-3">
                  <Bilingual>
                    <Input aria-label={s.whyTitleUz} placeholder={s.whyTitleUz} maxLength={120} value={w.title_uz} onChange={(e) => setWhy(i, { title_uz: e.target.value })} />
                    <Input aria-label={s.whyTitleRu} placeholder={s.whyTitleRu} maxLength={120} value={w.title_ru} onChange={(e) => setWhy(i, { title_ru: e.target.value })} />
                  </Bilingual>
                  <Bilingual>
                    <Textarea aria-label={s.whyTextUz} placeholder={s.whyTextUz} rows={2} maxLength={400} value={w.text_uz} onChange={(e) => setWhy(i, { text_uz: e.target.value })} />
                    <Textarea aria-label={s.whyTextRu} placeholder={s.whyTextRu} rows={2} maxLength={400} value={w.text_ru} onChange={(e) => setWhy(i, { text_ru: e.target.value })} />
                  </Bilingual>
                </div>
              </li>
            ))}
          </ol>
          {form.why_items.length < 6 && (
            <Button variant="secondary" size="sm" className="mt-4" onClick={() => set("why_items", [...form.why_items, { title_uz: "", title_ru: "", text_uz: "", text_ru: "" }])}>
              <IPlus className="h-4 w-4" /> {s.whyAdd}
            </Button>
          )}
        </Card>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur lg:left-[264px]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-end gap-3 px-4 py-3 sm:px-6 lg:px-10">
          {error && <p role="alert" className="mr-auto text-[0.88rem] text-red-600">{error}</p>}
          {!error && dirty && <p className="mr-auto text-[0.85rem] text-amber-700">{t.common.unsaved}</p>}
          <Button onClick={save} loading={saving} disabled={!dirty}>{saving ? t.common.saving : t.common.save}</Button>
        </div>
      </div>
    </>
  );
}
