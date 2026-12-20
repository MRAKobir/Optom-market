"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { addGalleryPhotos, deleteGalleryPhoto, moveGalleryPhoto, setHeroFromGallery, updateGalleryPhoto } from "@/lib/admin/actions/gallery";
import { discardUploads } from "@/lib/admin/actions/products";
import { processImage, uploadProcessed } from "@/lib/admin/upload";
import { MAX_IMAGE_INPUT_BYTES, mediaUrl } from "@/lib/media";
import type { GalleryPhoto } from "@/lib/types";
import { useAdmin } from "./AdminProvider";
import { Dropzone, IMAGE_ACCEPT } from "./Dropzone";
import { IHome, ILeft, IRight, ITrash } from "./icons";
import { UploadQueue } from "./UploadQueue";
import { Badge, Button, Card, EmptyState, IconButton, Input, PageHeader, Spinner, Toggle } from "./ui";
import { useUploadQueue } from "./useUploadQueue";

export function GalleryManager({ photos, hero }: { photos: GalleryPhoto[]; hero: string | null }) {
  const { t, toast, confirm, errorText } = useAdmin();
  const g = t.gallery;
  const router = useRouter();
  const queue = useUploadQueue(errorText);
  const [busy, setBusy] = useState<string | null>(null);

  async function addFiles(files: File[]) {
    const n = await queue.run(files, async (file, progress, setPreview) => {
      const img = await processImage(file);
      setPreview(img.preview);
      const up = await uploadProcessed("gallery", img, progress);
      const r = await addGalleryPhotos([up]);
      if (!r.ok) {
        await discardUploads([up.path, up.thumb_path]);
        throw new Error(r.error);
      }
    });
    if (n) {
      toast("success", t.images.uploaded(n));
      router.refresh();
    }
  }

  async function run(id: string, fn: () => Promise<{ ok: boolean; error?: string }>, ok?: string) {
    setBusy(id);
    const r = await fn();
    setBusy(null);
    if (!r.ok) return toast("error", errorText(r.error ?? "unknown"));
    if (ok) toast("success", ok);
    router.refresh();
  }

  return (
    <>
      <PageHeader title={g.title} lead={g.lead} />
      <Card>
        <Dropzone accept={IMAGE_ACCEPT} multiple onFiles={addFiles} title={t.images.drop} hint={`${t.images.hint(MAX_IMAGE_INPUT_BYTES / 1048576)} · ${t.images.optimized}`} />
        <UploadQueue items={queue.items} onClear={queue.clear} />
      </Card>

      {photos.length === 0 ? (
        <div className="mt-6"><EmptyState title={g.empty} /></div>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {photos.map((p, i) => (
            <PhotoItem
              key={p.id + p.caption_uz + p.caption_ru + p.is_published}
              photo={p}
              isHero={hero === p.path}
              busy={busy === p.id}
              disabled={!!busy}
              first={i === 0}
              last={i === photos.length - 1}
              onMove={(d) => run(p.id, () => moveGalleryPhoto(p.id, d))}
              onSave={(v) => run(p.id, () => updateGalleryPhoto(p.id, v), t.common.saved)}
              onHero={() => run(p.id, () => setHeroFromGallery(p.id), g.heroSet)}
              onDelete={async () => {
                const ok = await confirm({ title: t.images.deleteTitle, text: `${t.images.deleteText} ${t.common.irreversible}`, confirm: t.common.delete, danger: true });
                if (ok) run(p.id, () => deleteGalleryPhoto(p.id), t.common.deleted);
              }}
            />
          ))}
        </ul>
      )}
    </>
  );
}

function PhotoItem({
  photo,
  isHero,
  busy,
  disabled,
  first,
  last,
  onMove,
  onSave,
  onHero,
  onDelete,
}: {
  photo: GalleryPhoto;
  isHero: boolean;
  busy: boolean;
  disabled: boolean;
  first: boolean;
  last: boolean;
  onMove: (d: -1 | 1) => void;
  onSave: (v: { caption_uz: string; caption_ru: string; is_published: boolean }) => void;
  onHero: () => void;
  onDelete: () => void;
}) {
  const { t } = useAdmin();
  const g = t.gallery;
  const [uz, setUz] = useState(photo.caption_uz);
  const [ru, setRu] = useState(photo.caption_ru);
  const dirty = uz !== photo.caption_uz || ru !== photo.caption_ru;
  return (
    <li className="overflow-hidden rounded-3xl border border-line/70 bg-white">
      <div className="relative aspect-[4/3] bg-stone">
        <Image src={mediaUrl(photo.thumb_path)!} alt={photo.caption_uz} fill sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 100vw" className="object-cover" />
        <div className="absolute top-3 left-3 flex gap-1.5">
          {isHero && <Badge tone="blue">{g.isHero}</Badge>}
          {!photo.is_published && <Badge tone="amber">{g.hidden}</Badge>}
        </div>
        {busy && <span className="absolute inset-0 grid place-items-center bg-white/60"><Spinner className="h-6 w-6 text-cobalt" /></span>}
      </div>
      <div className="grid gap-3 p-4">
        <Input value={uz} onChange={(e) => setUz(e.target.value)} placeholder={g.captionUz} aria-label={g.captionUz} maxLength={300} />
        <Input value={ru} onChange={(e) => setRu(e.target.value)} placeholder={g.captionRu} aria-label={g.captionRu} maxLength={300} />
        {dirty && (
          <Button size="sm" onClick={() => onSave({ caption_uz: uz, caption_ru: ru, is_published: photo.is_published })} disabled={disabled}>
            {t.common.save}
          </Button>
        )}
        <Toggle checked={photo.is_published} disabled={disabled} onChange={(v) => onSave({ caption_uz: photo.caption_uz, caption_ru: photo.caption_ru, is_published: v })} label={g.visible} />
        <div className="flex items-center justify-between gap-1 border-t border-line pt-3">
          <div className="flex">
            <IconButton label={t.common.moveUp} disabled={first || disabled} onClick={() => onMove(-1)}><ILeft className="h-4 w-4" /></IconButton>
            <IconButton label={t.common.moveDown} disabled={last || disabled} onClick={() => onMove(1)}><IRight className="h-4 w-4" /></IconButton>
          </div>
          <div className="flex items-center">
            {!isHero && (
              <button type="button" disabled={disabled} onClick={onHero} className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[0.82rem] hover:bg-stone disabled:opacity-40">
                <IHome className="h-4 w-4" /> {g.useHero}
              </button>
            )}
            <IconButton label={t.common.delete} disabled={disabled} onClick={onDelete} className="hover:bg-red-50 hover:text-red-700"><ITrash className="h-4 w-4" /></IconButton>
          </div>
        </div>
      </div>
    </li>
  );
}
