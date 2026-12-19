"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { addProductImages, deleteProductImage, discardUploads, reorderProductImages, replaceProductImage } from "@/lib/admin/actions/products";
import { processImage, uploadProcessed } from "@/lib/admin/upload";
import { MAX_IMAGE_INPUT_BYTES, mediaUrl } from "@/lib/media";
import type { ProductImage } from "@/lib/types";
import { useAdmin } from "./AdminProvider";
import { Dropzone, IMAGE_ACCEPT } from "./Dropzone";
import { ILeft, IRight, IStar, ISwap, ITrash } from "./icons";
import { UploadQueue } from "./UploadQueue";
import { Badge, Card, IconButton, Spinner } from "./ui";
import { useUploadQueue } from "./useUploadQueue";

export function ProductImages({ productId, initial, onChange }: { productId: string; initial: ProductImage[]; onChange?: (n: number) => void }) {
  const { t, toast, confirm, errorText } = useAdmin();
  const [images, setImagesState] = useState(() => [...initial].sort((a, b) => a.sort_order - b.sort_order));
  useEffect(() => onChange?.(images.length), [images.length, onChange]);
  const [busy, setBusy] = useState<string | null>(null);
  const queue = useUploadQueue(errorText);
  const replaceInput = useRef<HTMLInputElement>(null);
  const replacing = useRef<string | null>(null);
  const folder = `products/${productId}`;

  const setImages = setImagesState;

  async function addFiles(files: File[]) {
    const n = await queue.run(files, async (file, progress, setPreview) => {
      const img = await processImage(file);
      setPreview(img.preview);
      const up = await uploadProcessed(folder, img, progress);
      const r = await addProductImages(productId, [up]);
      if (!r.ok) {
        await discardUploads([up.path, up.thumb_path]);
        throw new Error(r.error);
      }
      setImages((l) => [...l, ...(r.images as ProductImage[])]);
    });
    if (n) toast("success", t.images.uploaded(n));
  }

  async function saveOrder(next: ProductImage[], prev: ProductImage[]) {
    setImages(() => next);
    const r = await reorderProductImages(productId, next.map((i) => i.id));
    if (!r.ok) {
      setImages(() => prev);
      toast("error", errorText(r.error));
    } else toast("success", t.images.reordered);
  }

  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= images.length) return;
    const next = [...images];
    [next[i], next[j]] = [next[j], next[i]];
    saveOrder(next, images);
  };

  const makeMain = (i: number) => {
    const next = [images[i], ...images.filter((_, k) => k !== i)];
    saveOrder(next, images);
  };

  async function replace(file: File) {
    const id = replacing.current;
    if (!id) return;
    setBusy(id);
    try {
      const img = await processImage(file);
      const up = await uploadProcessed(folder, img);
      URL.revokeObjectURL(img.preview);
      const r = await replaceProductImage(id, up);
      if (!r.ok) {
        await discardUploads([up.path, up.thumb_path]);
        throw new Error(r.error);
      }
      setImages((l) => l.map((x) => (x.id === id ? (r.image as ProductImage) : x)));
      toast("success", t.images.replaced);
    } catch (e) {
      toast("error", errorText(e instanceof Error ? e.message : "unknown"));
    } finally {
      setBusy(null);
      replacing.current = null;
    }
  }

  async function remove(img: ProductImage) {
    const ok = await confirm({ title: t.images.deleteTitle, text: `${t.images.deleteText} ${t.common.irreversible}`, confirm: t.common.delete, danger: true });
    if (!ok) return;
    setBusy(img.id);
    const r = await deleteProductImage(img.id);
    setBusy(null);
    if (!r.ok) return toast("error", errorText(r.error));
    setImages((l) => l.filter((x) => x.id !== img.id));
    toast("success", t.common.deleted);
  }

  return (
    <Card title={t.products.images} lead={t.products.imagesLead}>
      {images.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-label={t.products.images}>
          {images.map((img, i) => (
            <li key={img.id} className="group overflow-hidden rounded-2xl border border-line/70 bg-paper">
              <div className="relative aspect-square bg-stone">
                <Image src={mediaUrl(img.thumb_path)!} alt="" fill sizes="(min-width: 1024px) 220px, 45vw" className="object-contain" />
                {i === 0 && (
                  <span className="absolute top-2 left-2">
                    <Badge tone="blue">{t.images.main}</Badge>
                  </span>
                )}
                {busy === img.id && (
                  <span className="absolute inset-0 grid place-items-center bg-white/70">
                    <Spinner className="h-6 w-6 text-cobalt" />
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-1 p-1.5">
                <div className="flex">
                  <IconButton label={t.common.moveUp} disabled={i === 0 || !!busy} onClick={() => move(i, -1)}><ILeft className="h-4 w-4" /></IconButton>
                  <IconButton label={t.common.moveDown} disabled={i === images.length - 1 || !!busy} onClick={() => move(i, 1)}><IRight className="h-4 w-4" /></IconButton>
                </div>
                <div className="flex">
                  {i > 0 && <IconButton label={t.images.makeMain} disabled={!!busy} onClick={() => makeMain(i)}><IStar className="h-4 w-4" /></IconButton>}
                  <IconButton
                    label={t.common.replace}
                    disabled={!!busy}
                    onClick={() => {
                      replacing.current = img.id;
                      replaceInput.current?.click();
                    }}
                  >
                    <ISwap className="h-4 w-4" />
                  </IconButton>
                  <IconButton label={t.common.delete} disabled={!!busy} onClick={() => remove(img)} className="hover:bg-red-50 hover:text-red-700"><ITrash className="h-4 w-4" /></IconButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-1 text-[0.92rem] text-muted">{t.images.empty}</p>
      )}

      <div className="mt-4">
        <Dropzone accept={IMAGE_ACCEPT} multiple onFiles={addFiles} title={t.images.drop} hint={`${t.images.hint(MAX_IMAGE_INPUT_BYTES / 1048576)} · ${t.images.optimized}`} />
      </div>
      <UploadQueue items={queue.items} onClear={queue.clear} />
      <input
        ref={replaceInput}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) replace(f);
        }}
      />
    </Card>
  );
}
