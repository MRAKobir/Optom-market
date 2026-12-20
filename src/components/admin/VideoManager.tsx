"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteVideo, moveVideo, saveVideo, setVideoPublished, type VideoInput } from "@/lib/admin/actions/videos";
import { uploadVideo } from "@/lib/admin/upload";
import { MAX_VIDEO_BYTES, mediaUrl } from "@/lib/media";
import type { Video } from "@/lib/types";
import { useAdmin } from "./AdminProvider";
import { Dropzone, VIDEO_ACCEPT } from "./Dropzone";
import { IDown, IPlus, ITrash, IUp, IVideo } from "./icons";
import { ImageField, useDraftUploads } from "./ImageField";
import { Panel } from "./Panel";
import { formatBytes } from "./StorageMeter";
import { Badge, Bilingual, Button, EmptyState, Field, IconButton, Input, PageHeader, ProgressBar, Spinner, Textarea, Toggle } from "./ui";

const blank: VideoInput = {
  title_uz: "",
  title_ru: "",
  description_uz: "",
  description_ru: "",
  video_path: null,
  mime_type: null,
  size_bytes: null,
  external_url: "",
  poster_path: null,
  is_published: false,
};

export function VideoManager({ videos, linked }: { videos: Video[]; linked: Record<string, number> }) {
  const { t, locale, toast, confirm, errorText } = useAdmin();
  const v = t.videos;
  const router = useRouter();
  const uploads = useDraftUploads();
  const [editing, setEditing] = useState<{ id: string | null; form: VideoInput } | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const title = (x: { title_uz: string; title_ru: string }) => (locale === "ru" ? x.title_ru || x.title_uz : x.title_uz || x.title_ru);

  const open = (video: Video | null) => {
    setError(null);
    setEditing({
      id: video?.id ?? null,
      form: video
        ? {
            title_uz: video.title_uz,
            title_ru: video.title_ru,
            description_uz: video.description_uz,
            description_ru: video.description_ru,
            video_path: video.video_path,
            mime_type: video.mime_type,
            size_bytes: video.size_bytes,
            external_url: video.external_url ?? "",
            poster_path: video.poster_path,
            is_published: video.is_published,
          }
        : blank,
    });
  };
  const close = () => {
    if (progress != null) return;
    uploads.discardAll();
    setEditing(null);
  };
  const set = <K extends keyof VideoInput>(k: K, val: VideoInput[K]) => setEditing((e) => (e ? { ...e, form: { ...e.form, [k]: val } } : e));

  async function pickVideo(file: File) {
    setError(null);
    setProgress(0);
    try {
      const up = await uploadVideo(file, setProgress);
      uploads.track(up.path);
      setEditing((e) => (e ? { ...e, form: { ...e.form, video_path: up.path, mime_type: up.mime_type, size_bytes: up.size_bytes, external_url: "" } } : e));
      toast("success", v.uploaded);
    } catch (e) {
      setError(errorText(e instanceof Error ? e.message : "unknown"));
    } finally {
      setProgress(null);
    }
  }

  async function save() {
    if (!editing) return;
    const f = editing.form;
    if (!f.title_uz.trim() && !f.title_ru.trim()) return setError(t.errors.name);
    if (!f.video_path && !f.external_url.trim()) return setError(v.needSource);
    setSaving(true);
    setError(null);
    const r = await saveVideo(editing.id, f);
    setSaving(false);
    if (!r.ok) return setError(errorText(r.error));
    uploads.settle([f.video_path, f.poster_path]);
    toast("success", editing.id ? t.common.saved : v.created);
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

  const e = editing;
  const src = e ? (e.form.video_path ? mediaUrl(e.form.video_path) : e.form.external_url.trim() || null) : null;

  return (
    <>
      <PageHeader title={v.title} lead={v.lead} actions={<Button onClick={() => open(null)}><IPlus className="h-5 w-5" /> {v.add}</Button>} />
      {videos.length === 0 ? (
        <EmptyState title={v.empty} action={<Button onClick={() => open(null)}><IPlus className="h-5 w-5" /> {v.add}</Button>} />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line/70 bg-white">
          {videos.map((x, i) => {
            const poster = mediaUrl(x.poster_path);
            return (
              <li key={x.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-3 sm:p-4">
                <button type="button" onClick={() => open(x)} className="flex min-w-0 flex-1 basis-[260px] items-center gap-4 text-left">
                  <div className="relative grid aspect-video w-28 shrink-0 place-items-center overflow-hidden rounded-2xl bg-graphite text-white/70">
                    {poster ? <Image src={poster} alt="" fill sizes="112px" className="object-cover" /> : <IVideo className="h-6 w-6" />}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{title(x)}</p>
                    <p className="truncate text-[0.8rem] text-muted">
                      {x.size_bytes ? formatBytes(x.size_bytes) : x.external_url ? "URL" : ""}
                      {linked[x.id] ? ` · ${v.linked(linked[x.id])}` : ""}
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-2">
                  <Badge tone={x.is_published ? "green" : "amber"}>{x.is_published ? t.common.published : t.common.draft}</Badge>
                  <Toggle label="" ariaLabel={t.common.published} checked={x.is_published} disabled={!!busy} onChange={(val) => run(x.id, () => setVideoPublished(x.id, val))} />
                  <IconButton label={t.common.moveUp} disabled={i === 0 || !!busy} onClick={() => run(x.id, () => moveVideo(x.id, -1))}><IUp className="h-4 w-4" /></IconButton>
                  <IconButton label={t.common.moveDown} disabled={i === videos.length - 1 || !!busy} onClick={() => run(x.id, () => moveVideo(x.id, 1))}><IDown className="h-4 w-4" /></IconButton>
                  <Button variant="ghost" size="sm" onClick={() => open(x)}>{t.common.edit}</Button>
                  <IconButton
                    label={t.common.delete}
                    disabled={!!busy}
                    className="hover:bg-red-50 hover:text-red-700"
                    onClick={async () => {
                      const ok = await confirm({ title: v.deleteTitle, text: `${v.deleteText} ${t.common.irreversible}`, confirm: t.common.delete, danger: true });
                      if (ok) run(x.id, () => deleteVideo(x.id), t.common.deleted);
                    }}
                  >
                    {busy === x.id ? <Spinner className="h-4 w-4" /> : <ITrash className="h-4 w-4" />}
                  </IconButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {e && (
        <Panel
          title={e.id ? v.editTitle : v.add}
          onClose={close}
          footer={
            <>
              <Button variant="secondary" onClick={close} disabled={progress != null}>{t.common.cancel}</Button>
              <Button onClick={save} loading={saving} disabled={progress != null}>{saving ? t.common.saving : t.common.save}</Button>
            </>
          }
        >
          <div className="grid gap-5">
            <Bilingual>
              <Field label={v.titleUz}>{(id) => <Input id={id} value={e.form.title_uz} maxLength={200} onChange={(ev) => set("title_uz", ev.target.value)} />}</Field>
              <Field label={v.titleRu}>{(id) => <Input id={id} value={e.form.title_ru} maxLength={200} onChange={(ev) => set("title_ru", ev.target.value)} />}</Field>
            </Bilingual>
            <Bilingual>
              <Field label={v.descUz} optional={t.common.optional}>{(id) => <Textarea id={id} rows={3} value={e.form.description_uz} maxLength={2000} onChange={(ev) => set("description_uz", ev.target.value)} />}</Field>
              <Field label={v.descRu} optional={t.common.optional}>{(id) => <Textarea id={id} rows={3} value={e.form.description_ru} maxLength={2000} onChange={(ev) => set("description_ru", ev.target.value)} />}</Field>
            </Bilingual>

            <div>
              <p className="mb-1.5 text-[0.88rem] font-medium">{v.file}</p>
              {src && (
                <div className="mb-3 overflow-hidden rounded-2xl bg-black">
                  <video key={src} controls playsInline preload="metadata" poster={mediaUrl(e.form.poster_path) ?? undefined} className="aspect-video w-full object-contain">
                    <source src={src} type={e.form.mime_type ?? undefined} />
                  </video>
                </div>
              )}
              {e.form.video_path && <p className="mb-3 text-[0.82rem] text-muted">{v.current}{e.form.size_bytes ? ` · ${formatBytes(e.form.size_bytes)}` : ""}</p>}
              {progress != null ? (
                <div className="rounded-2xl border border-line p-4">
                  <p className="mb-2 text-[0.88rem]">{t.images.uploading} {Math.round(progress * 100)}%</p>
                  <ProgressBar value={progress} />
                </div>
              ) : (
                <Dropzone accept={VIDEO_ACCEPT} onFiles={(f) => pickVideo(f[0])} title={e.form.video_path ? t.common.replace : t.common.choose} hint={v.fileHint(MAX_VIDEO_BYTES / 1048576)} compact />
              )}
            </div>

            {!e.form.video_path && (
              <Field label={v.url} hint={v.urlHint} optional={t.common.optional}>
                {(id) => <Input id={id} type="url" value={e.form.external_url} onChange={(ev) => set("external_url", ev.target.value)} placeholder="https://…" />}
              </Field>
            )}

            <ImageField label={v.poster} hint={v.posterHint} value={e.form.poster_path} onChange={(p) => set("poster_path", p)} folder="posters" track={uploads.track} max={1600} frame="aspect-video" />
            <Toggle checked={e.form.is_published} onChange={(val) => set("is_published", val)} label={t.common.published} />
            {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-[0.9rem] text-red-700">{error}</p>}
          </div>
        </Panel>
      )}
    </>
  );
}
