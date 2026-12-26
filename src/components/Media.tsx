"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { videoFiles } from "@/lib/film";
import { mediaUrl } from "@/lib/media";
import { loc, type GalleryPhoto, type Video } from "@/lib/types";
import { ChevronLeft, ChevronRight, Close, Play } from "./Icons";
import { Photo } from "./Photo";
import { useShop } from "./ShopProvider";

/**
 * Video player: always started by the visitor. The frame takes the video's own
 * shape (phone videos stay upright, no black bars), read from the cover photo
 * or, without one, from the video's header.
 */
export function VideoCard({ video, label, invert = false }: { video: Video; label?: string; invert?: boolean }) {
  const { t, locale } = useShop();
  const [ratio, setRatio] = useState<number | null>(null);
  const [started, setStarted] = useState(false);
  const player = useRef<HTMLVideoElement | null>(null);
  const { src, poster } = videoFiles(video);
  const title = loc(video, "title", locale);
  const name = label ?? title;
  const description = loc(video, "description", locale);
  const measure = useCallback((w: number, h: number) => w > 0 && h > 0 && setRatio(w / h), []);
  if (!src) return null;
  const shape = ratio ?? 16 / 9;
  return (
    <figure className="mx-auto w-full" style={{ maxWidth: `calc(78svh * ${shape})` }}>
      <div className="group relative overflow-hidden rounded-photo bg-glaze-deep" style={{ aspectRatio: shape }}>
        <video
          ref={(el) => {
            player.current = el;
            // The header can be read before React attaches onLoadedMetadata.
            if (el && el.readyState >= 1 && ratio == null) measure(el.videoWidth, el.videoHeight);
          }}
          controls={started}
          playsInline
          preload={poster ? "none" : "metadata"}
          onLoadedMetadata={(e) => measure(e.currentTarget.videoWidth, e.currentTarget.videoHeight)}
          onPlay={() => setStarted(true)}
          className="absolute inset-0 h-full w-full object-contain"
          aria-label={name}
        >
          {/* #t shows the first frame while there is no cover photo. */}
          <source src={poster ? src : `${src}#t=0.1`} type={video.mime_type ?? undefined} />
        </video>
        {!started && (
          <button
            type="button"
            onClick={() => {
              setStarted(true);
              // A refused start (e.g. a power-saving phone) leaves the normal controls showing.
              player.current?.play().catch(() => {});
            }}
            className="absolute inset-0 grid w-full place-items-center focus-visible:-outline-offset-4 focus-visible:outline-white"
            aria-label={`${t.media.play}: ${name}`}
          >
            {poster && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={poster}
                alt=""
                ref={(el) => {
                  // Cached covers can finish loading before React attaches onLoad.
                  if (el?.complete && ratio == null) measure(el.naturalWidth, el.naturalHeight);
                }}
                onLoad={(e) => measure(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
            <span className="relative grid h-18 w-18 place-items-center rounded-full bg-white text-cobalt transition-transform duration-500 ease-out-soft group-hover:scale-110 sm:h-22 sm:w-22">
              <Play className="h-8 w-8 translate-x-0.5" />
            </span>
          </button>
        )}
      </div>
      {(title || description) && (
        <figcaption className="mt-4">
          <p className="font-medium">{title}</p>
          {description && <p className={`mt-1 text-[0.95rem] leading-relaxed ${invert ? "text-white/70" : "text-muted"}`}>{description}</p>}
        </figcaption>
      )}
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
      className="fixed inset-0 z-[70] flex flex-col bg-glaze-deep/97 text-white"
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

/** All photos in an even grid, or, on the homepage, a composed first few:
 *  five make one large and four small; with `strip`, up to four in a row. */
export function PhotoGrid({ photos, limit, strip = false }: { photos: GalleryPhoto[]; limit?: number; strip?: boolean }) {
  const { t, locale } = useShop();
  const [open, setOpen] = useState<number | null>(null);
  const shown = limit ? photos.slice(0, limit) : photos;
  const lead = !strip && limit != null && shown.length >= 5;
  const full = photos.map((p) => ({ src: mediaUrl(p.path)!, alt: loc(p, "caption", locale), w: p.width, h: p.height }));
  return (
    <>
      <ul className={`grid grid-cols-2 gap-2 sm:gap-3 ${limit ? "lg:grid-cols-4" : "md:grid-cols-3 lg:grid-cols-4"}`}>
        {shown.map((p, i) => {
          const big = lead && i === 0;
          return (
            <li key={p.id} className={big ? "col-span-2 row-span-2" : ""}>
              <button type="button" onClick={() => setOpen(i)} className="group block h-full w-full" aria-label={`${t.media.open}: ${loc(p, "caption", locale) || i + 1}`}>
                <Photo
                  src={mediaUrl(big ? p.path : p.thumb_path)!}
                  alt={loc(p, "caption", locale)}
                  sizes={big ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                  className="aspect-square h-full w-full rounded-photo"
                  imgClassName="transition-transform duration-[1.1s] ease-out-soft group-hover:scale-[1.035]"
                />
              </button>
            </li>
          );
        })}
      </ul>
      {open != null && <Lightbox photos={full} index={open} onClose={() => setOpen(null)} />}
    </>
  );
}

/** Homepage "screening room": the first video leads, photos run underneath.
 *  Without a video the photos take the whole stage. */
export function MediaShowcase({ photos, videos }: { photos: GalleryPhoto[]; videos: Video[] }) {
  const { t } = useShop();
  if (!photos.length && !videos.length) return null;
  const video = videos[0];
  return (
    <section aria-labelledby="media-title" className="bg-glaze text-white">
      <div className="shell py-20 sm:py-28 lg:py-32">
        <div className={video ? "grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14" : "flex flex-wrap items-end justify-between gap-6"}>
          <div className={video ? "lg:col-span-4" : ""}>
            <h2 id="media-title" className="h-section">{t.media.title}</h2>
            <p className="mt-4 max-w-[30rem] text-[1.05rem] leading-relaxed text-white/70">{t.media.lead}</p>
            {video && <Link href="/gallery" className="btn btn-gilt mt-8">{t.media.viewAll}</Link>}
          </div>
          {video ? <div className="lg:col-span-8"><VideoCard video={video} invert /></div> : <Link href="/gallery" className="btn btn-gilt">{t.media.viewAll}</Link>}
        </div>
        {photos.length > 0 && (
          <div className={video ? "mt-12 lg:mt-16" : "mt-10"}>
            <PhotoGrid photos={photos} limit={video || photos.length < 5 ? 4 : 5} strip={Boolean(video)} />
          </div>
        )}
      </div>
    </section>
  );
}
