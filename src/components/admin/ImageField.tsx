"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { discardUploads } from "@/lib/admin/actions/products";
import { uploadSingleImage } from "@/lib/admin/upload";
import { mediaUrl } from "@/lib/media";
import { useAdmin } from "./AdminProvider";
import { IMAGE_ACCEPT } from "./Dropzone";
import { IUpload } from "./icons";
import { Button, ProgressBar, cx } from "./ui";

/**
 * Tracks files uploaded while a form is open, so files the owner uploaded
 * but never saved (replaced again, or the form was cancelled) are deleted
 * instead of filling up storage.
 */
export function useDraftUploads() {
  const fresh = useRef(new Set<string>());
  const track = useCallback((path: string) => fresh.current.add(path), []);
  /** Call after a successful save with the paths the saved record now uses. */
  const settle = useCallback((keep: (string | null | undefined)[]) => {
    const drop = [...fresh.current].filter((p) => !keep.includes(p));
    fresh.current.clear();
    if (drop.length) void discardUploads(drop);
  }, []);
  const discardAll = useCallback(() => settle([]), [settle]);
  return { track, settle, discardAll };
}

export function ImageField({
  label,
  hint,
  value,
  onChange,
  folder,
  track,
  max = 2000,
  frame = "aspect-[4/3]",
  contain,
}: {
  label: string;
  hint?: string;
  value: string | null;
  onChange: (path: string | null) => void;
  folder: "categories" | "posters" | "promotions" | "site";
  track: (path: string) => void;
  max?: number;
  frame?: string;
  contain?: boolean;
}) {
  const { t, toast, errorText } = useAdmin();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const url = mediaUrl(value);

  async function pick(file: File) {
    setProgress(0);
    try {
      const up = await uploadSingleImage(folder, file, setProgress, max);
      track(up.path);
      onChange(up.path);
    } catch (e) {
      toast("error", errorText(e instanceof Error ? e.message : "unknown"));
    } finally {
      setProgress(null);
    }
  }

  return (
    <div>
      <p className="mb-1.5 text-[0.88rem] font-medium">{label}</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className={cx("relative w-full overflow-hidden rounded-2xl border border-line/70 bg-stone sm:w-56", frame)}>
          {url ? (
            <Image src={url} alt="" fill sizes="224px" className={contain ? "object-contain p-2" : "object-cover"} />
          ) : (
            <button type="button" onClick={() => input.current?.click()} className="grid h-full w-full place-items-center text-muted hover:text-cobalt">
              <IUpload className="h-7 w-7" />
            </button>
          )}
          {progress != null && (
            <div className="absolute inset-x-3 bottom-3">
              <ProgressBar value={progress} />
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" loading={progress != null} onClick={() => input.current?.click()}>
            {url ? t.media.change : t.media.upload}
          </Button>
          {url && (
            <Button variant="ghost" size="sm" disabled={progress != null} onClick={() => onChange(null)}>
              {t.media.remove}
            </Button>
          )}
        </div>
      </div>
      {hint && <p className="mt-1.5 text-[0.8rem] leading-snug text-muted">{hint}</p>}
      <input
        ref={input}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) pick(f);
        }}
      />
    </div>
  );
}
