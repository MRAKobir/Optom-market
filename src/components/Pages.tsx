"use client";

import Link from "next/link";
import { mediaUrl } from "@/lib/media";
import { loc, type GalleryPhoto, type Promotion, type Video } from "@/lib/types";
import { ContactList } from "./Contact";
import { PhotoGrid, VideoCard } from "./Media";
import { PageBand } from "./PageBand";
import { PageHeading } from "./PageHeading";
import { Photo } from "./Photo";
import { PromoDates } from "./Promo";
import { useContacts, useShop } from "./ShopProvider";
import { WhyUs } from "./WhyUs";

const body = "shell py-14 sm:py-20 lg:py-24";

export function AboutView({ photo }: { photo?: GalleryPhoto }) {
  const { t, settings, locale } = useShop();
  const text = loc(settings, "about", locale);
  return (
    <>
      <PageBand>
        <PageHeading section="about" leadKey={null} override={{ uz: settings.about_title_uz, ru: settings.about_title_ru }} />
      </PageBand>
      <div className={body}>
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            {text ? (
              <p className="text-[1.1rem] leading-[1.75] whitespace-pre-line sm:text-[1.2rem]">{text}</p>
            ) : (
              <p className="font-display text-[1.6rem] leading-[1.3] tracking-[-0.018em] text-balance sm:text-[2.1rem]">{t.intro.statement}</p>
            )}
            <Link href="/contact" className="mt-10 btn btn-cobalt">
              {t.contact.page}
            </Link>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <Photo
              src={photo ? mediaUrl(photo.path)! : "/images/store-wall.jpg"}
              alt={photo ? loc(photo, "caption", locale) : ""}
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="aspect-[4/5] rounded-photo"
            />
          </div>
        </div>
      </div>
      <WhyUs />
    </>
  );
}

export function PromotionsView({ promotions }: { promotions: Promotion[] }) {
  const { t, locale, categories } = useShop();
  return (
    <>
      <PageBand><PageHeading section="promo" /></PageBand>
      <div className={body}>
      {promotions.length ? (
        <ul className="grid gap-6 lg:grid-cols-2">
          {promotions.map((p) => {
            const category = categories.find((c) => c.id === p.category_id);
            const text = loc(p, "text", locale);
            return (
              <li key={p.id} className="flex flex-col overflow-hidden rounded-photo bg-white">
                {p.image_path && (
                  <Photo src={mediaUrl(p.image_path)!} alt="" sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[16/9]" />
                )}
                <div className="flex flex-1 flex-col p-7 sm:p-9">
                  <p className="flex flex-wrap items-center gap-2 text-[0.82rem]">
                    <span className="rounded-full bg-gilt-soft px-3 py-1 font-medium text-graphite">{t.promo.eyebrow}</span>
                    <PromoDates promo={p} className="inline-flex items-center gap-1.5 text-muted" />
                  </p>
                  <h2 className="mt-5 font-display text-[clamp(1.5rem,2.4vw,2.1rem)] leading-[1.1] tracking-[-0.022em]">{loc(p, "title", locale)}</h2>
                  {text && <p className="mt-3 leading-relaxed whitespace-pre-line text-muted">{text}</p>}
                  {category && (
                    <Link href={`/products/${category.slug}`} className="mt-auto inline-flex w-fit items-center gap-2 pt-6 font-medium text-cobalt">
                      {loc(category, "name", locale)}
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="rounded-photo border border-dashed border-line p-8 text-muted">{t.promo.empty}</p>
      )}
      </div>
    </>
  );
}

export function GalleryView({ photos, videos }: { photos: GalleryPhoto[]; videos: Video[] }) {
  const { t } = useShop();
  return (
    <>
      <PageBand><PageHeading section="media" /></PageBand>
      <div className={body}>
      {!photos.length && !videos.length && <p className="rounded-photo border border-dashed border-line p-8 text-muted">{t.media.empty}</p>}
      {videos.length > 0 && (
        <section className="mb-16" aria-labelledby="videos-title">
          <h2 id="videos-title" className="font-display text-[1.9rem] tracking-[-0.02em]">{t.media.videos}</h2>
          <ul className="mt-6 grid gap-8 md:grid-cols-2">
            {videos.map((v) => <li key={v.id}><VideoCard video={v} /></li>)}
          </ul>
        </section>
      )}
      {photos.length > 0 && (
        <section className="mb-16" aria-labelledby="photos-title">
          <h2 id="photos-title" className="mb-6 font-display text-[1.9rem] tracking-[-0.02em]">{t.media.photos}</h2>
          <PhotoGrid photos={photos} />
        </section>
      )}
      </div>
    </>
  );
}

export function ContactView() {
  const { hours } = useContacts();
  return (
    <>
      <PageBand><PageHeading section="contact" titleKey="page" /></PageBand>
      <div className={body}><ContactList hours={hours} /></div>
    </>
  );
}
