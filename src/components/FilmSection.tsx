"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CHAPTER_SECONDS, videoFiles } from "@/lib/film";
import { loc, type Video } from "@/lib/types";
import { Play } from "./Icons";
import { VideoCard } from "./Media";
import { useShop } from "./ShopProvider";

/**
 * The first published video, right under the shopfronts. The shop film also
 * lists its departments: each one opens the film at that shelf and, while it
 * is on screen, leads to the department's products.
 */
export function FilmSection({ video }: { video: Video | undefined }) {
  const { t, locale, categories } = useShop();
  const player = useRef<HTMLVideoElement>(null);
  const preview = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [time, setTime] = useState(0);
  const files = video ? videoFiles(video) : null;
  const loop = files?.loop;

  // A short silent preview moves only while it is on screen, and never for
  // visitors who asked for less motion or less data.
  useEffect(() => {
    const el = preview.current;
    if (!el || !loop || started) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        if (!el.src) el.src = loop;
        el.play().catch(() => {});
      } else el.pause();
    }, { threshold: 0.35 });
    seen.observe(el);
    return () => seen.disconnect();
  }, [loop, started]);

  if (!video || !files?.src) return null;
  const title = loc(video, "title", locale);
  const lead = loc(video, "description", locale);
  const film = files.film;
  const chapters = (film?.chapters ?? []).flatMap((c) => {
    const category = categories.find((x) => x.slug === c.slug);
    return category ? [{ ...c, name: loc(category, "name", locale) }] : [];
  });
  const now = started ? chapters.findIndex((c) => time >= c.at - 0.05 && time < c.at + CHAPTER_SECONDS - 0.05) : -1;

  function playFrom(at: number) {
    const el = player.current;
    if (!el) return;
    setStarted(true);
    setTime(at);
    const start = () => {
      el.currentTime = at;
      // A refused start leaves the normal controls showing.
      el.play().catch(() => {});
    };
    if (at === 0 || el.readyState >= 1) return start();
    el.addEventListener("loadedmetadata", start, { once: true });
    el.preload = "auto";
    el.load();
  }

  return (
    <section aria-labelledby="film-title" className="overflow-hidden bg-glaze-deep text-white">
      <div className="shell grid gap-x-14 gap-y-8 py-14 sm:py-20 lg:grid-cols-12 lg:items-center lg:py-24">
        <div className="lg:col-span-7 lg:self-end">
          <h2 id="film-title" className="h-section">{title}</h2>
          {lead && <p className="mt-4 max-w-[32rem] text-[1rem] leading-relaxed text-white/70 sm:text-[1.05rem]">{lead}</p>}
        </div>

        <div className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
          {film ? (
            <div
              className="relative mx-auto w-full overflow-hidden rounded-photo bg-glaze"
              style={{ aspectRatio: film.ratio, maxWidth: `calc(82svh * ${film.ratio})` }}
            >
              <video
                ref={player}
                src={files.src}
                controls={started}
                playsInline
                preload="none"
                onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
                className="absolute inset-0 h-full w-full scroll-mt-20"
                aria-label={title}
              />
              {!started && (
                <button
                  type="button"
                  onClick={() => playFrom(0)}
                  aria-label={`${t.media.play}: ${title}`}
                  className="group absolute inset-0 focus-visible:-outline-offset-4 focus-visible:outline-white"
                >
                  <video ref={preview} poster={files.poster ?? undefined} muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} className="absolute inset-0 h-full w-full object-cover" />
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-glaze-deep/90 to-transparent" />
                  <span className="absolute inset-x-0 bottom-0 flex items-center gap-4 p-5 text-left sm:p-6">
                    <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-white text-cobalt transition-transform duration-500 ease-out-soft group-hover:scale-110">
                      <Play className="h-6 w-6 translate-x-0.5" />
                    </span>
                    <span>
                      <span className="block font-medium">{t.media.play}</span>
                      <span className="block text-[0.9rem] text-white/75">{t.media.length(film.seconds)}</span>
                    </span>
                  </span>
                </button>
              )}
            </div>
          ) : (
            <VideoCard video={{ ...video, title_uz: "", title_ru: "", description_uz: "", description_ru: "" }} label={title} invert />
          )}
        </div>

        {chapters.length > 0 && (
          <ul className="grid grid-cols-1 gap-x-10 sm:grid-cols-2 lg:col-span-7 lg:self-start">
            {chapters.map((c, i) => {
              const on = i === now;
              const fill = on ? Math.min(1, Math.max(0.04, (time - c.at) / CHAPTER_SECONDS)) : 0;
              return (
                <li key={c.slug} className="relative flex items-center justify-between gap-3 border-b border-white/15">
                  <button
                    type="button"
                    onClick={() => {
                      playFrom(c.at + 0.05);
                      player.current?.scrollIntoView({ block: "nearest" });
                    }}
                    aria-current={on || undefined}
                    className={`min-h-12 flex-1 py-2.5 text-left text-[1.02rem] leading-snug transition-colors duration-300 hover:text-gilt-soft ${on ? "text-gilt-soft" : "text-white/85"}`}
                  >
                    {c.name}
                  </button>
                  <Link href={`/products/${c.slug}`} aria-label={`${t.media.toProducts}: ${c.name}`} className="shrink-0 rounded-full border border-white/25 px-3.5 py-1.5 text-[0.82rem] text-white/80 transition-colors duration-300 hover:border-white hover:text-white">
                    {t.media.toProducts}
                  </Link>
                  <span
                    aria-hidden="true"
                    style={{ transform: `scaleX(${fill})` }}
                    className="absolute inset-x-0 -bottom-px h-[2px] origin-left bg-gilt-soft shadow-[0_0_12px_#fff] transition-transform duration-300 ease-linear"
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
