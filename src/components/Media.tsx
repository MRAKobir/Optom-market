"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { mediaUrl } from "@/lib/media";
import { loc, type GalleryPhoto, type Video } from "@/lib/types";
import { ArrowUpRight, ChevronLeft, ChevronRight, Close } from "./Icons";
import { Photo } from "./Photo";
import { SectionHeading } from "./SectionHeading";
import { useShop } from "./ShopProvider";

/** Video player: always user-started, with controls. preload="none" keeps
 *  pages light — nothing downloads until the visitor presses play. */
export function VideoCard({ video }: { video: Video }) {
  const { locale } = useShop();
  const src = video.external_url ?? mediaUrl(video.video_path);
  const title = loc(video, "title", locale);
  const description = loc(video, "description", locale);
  if (!src) return null;
  return (
    <figure>
      <div className="overflow-hidden rounded-[18px] bg-black">
        <video
          controls
          playsInline
          preload="none"
          poster={mediaUrl(video.poster_path) ?? undefined}
          className="aspect-video w-full bg-black object-contain"
          aria-label={title}
        >
          <source src={src} type={video.mime_type ?? undefined} />
        </video>
      </div>
      <figcaption className="mt-3">
        <p className="font-medium">{title}</p>
        {description && <p className="mt-1 text-[0.92rem] leading-relaxed text-muted">{description}</p>}
      </figcaption>
    </figure>
  );
}

/** Keyboard- and touch-friendly photo viewer. */
export function Lightbox({ photos, index, onClose }: { photos: { src: string; alt: string; w: number; h: number }[]; index: number; onClose: () => void }) {
  const { t } = useShop();
  const [i, setI] = useState(index);
  const go = useCallback((d: number) => setI((v) => (v + d + photos.length) % photos.length), [photos.length]);
  const [touchX, setTouchX] = useState<number | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [go, onClose]);

  const p = photos[i];
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={p.alt || t.media.photos}
      className="fixed inset-0 z-[70] flex flex-col bg-black/95 text-white"
      onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX == null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        setTouchX(null);
      }}
    >
      <div className="flex items-center justify-between p-4 text-[0.9rem]">
        <span className="tabular-nums text-white/70">{i + 1} / {photos.length}</span>
        <button type="button" onClick={onClose} autoFocus className="inline-flex h-10 items-center gap-2 rounded-full border border-white/25 px-4">
          <Close className="h-4 w-4" /> {t.nav.close}
        </button>
      </div>
      <div className="relative flex-1">
        {/* Full-size file, shown whole (object-contain) at its true proportions. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={p.src} src={p.src} alt={p.alt} width={p.w} height={p.h} className="fade-in absolute inset-0 m-auto max-h-full max-w-full object-contain px-2" />
        {photos.length > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label={t.media.prev} className="absolute top-1/2 left-3 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20">
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label={t.media.next} className="absolute top-1/2 right-3 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 hover:bg-white/20">
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}
      </div>
      <p className="min-h-14 p-4 text-center text-[0.92rem] text-white/80">{p.alt}</p>
    </div>
  );
}

export function PhotoGrid({ photos, limit }: { photos: GalleryPhoto[]; limit?: number }) {
  const { t, locale } = useShop();
  const [open, setOpen] = useState<number | null>(null);
  const shown = limit ? photos.slice(0, limit) : photos;
  const full = photos.map((p) => ({ src: mediaUrl(p.path)!, alt: loc(p, "caption", locale), w: p.width, h: p.height }));
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:gap-5">
        {shown.map((p, i) => (
          <li key={p.id} className={limit && i === 0 ? "col-span-2 row-span-2" : ""}>
            <button type="button" onClick={() => setOpen(i)} className="group block h-full w-full text-left" aria-label={`${t.media.open}: ${loc(p, "caption", locale) || i + 1}`}>
              <Photo
                src={mediaUrl(p.thumb_path)!}
                alt={loc(p, "caption", locale)}
                sizes={limit && i === 0 ? "(min-width: 768px) 66vw, 100vw" : "(min-width: 768px) 33vw, 50vw"}
                className={`rounded-[16px] ${limit && i === 0 ? "aspect-square h-full" : "aspect-square"}`}
                imgClassName="transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.04]"
              />
            </button>
          </li>
        ))}
      </ul>
      {open != null && <Lightbox photos={full} index={open} onClose={() => setOpen(null)} />}
    </>
  );
}

/** Homepage strip: a few market photos and the first video. */
export function MediaShowcase({ photos, videos }: { photos: GalleryPhoto[]; videos: Video[] }) {
  const { t } = useShop();
  if (!photos.length && !videos.length) return null;
  return (
    <section aria-labelledby="media-title" className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8 sm:pb-32 lg:px-12 lg:pb-40">
      <SectionHeading
        id="media-title"
        title={t.media.title}
        lead={t.media.lead}
        aside={
          <Link href="/gallery" className="inline-flex h-11 w-fit shrink-0 items-center gap-2 rounded-full border border-graphite/20 px-5 text-[0.92rem] font-medium transition-colors hover:border-graphite">
            {t.media.viewAll} <ArrowUpRight className="h-4 w-4" />
          </Link>
        }
      />
      <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-5">
        {photos.length > 0 && (
          <div className={videos.length ? "lg:col-span-7" : "lg:col-span-12"}>
            <PhotoGrid photos={photos} limit={6} />
          </div>
        )}
        {videos.length > 0 && (
          <div className={photos.length ? "lg:col-span-5" : "lg:col-span-6"}>
            <VideoCard video={videos[0]} />
          </div>
        )}
      </div>
    </section>
  );
}
