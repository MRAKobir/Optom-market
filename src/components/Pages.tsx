"use client";

import Link from "next/link";
import { mediaUrl } from "@/lib/media";
import { loc, type GalleryPhoto, type Promotion, type Video } from "@/lib/types";
import { ContactList } from "./Contact";
import { ArrowUpRight, Clock } from "./Icons";
import { PhotoGrid, VideoCard } from "./Media";
import { PageHeading } from "./PageHeading";
import { Photo } from "./Photo";
import { PromoDates } from "./Promo";
import { useContacts, useShop } from "./ShopProvider";
import { WhyUs } from "./WhyUs";

const wrap = "mx-auto max-w-[1400px] px-5 pt-[120px] pb-24 sm:px-8 sm:pt-[140px] sm:pb-32 lg:px-12";

export function AboutView({ photo }: { photo?: GalleryPhoto }) {
  const { t, settings, locale } = useShop();
  const text = loc(settings, "about", locale);
  return (
    <>
      <div className={wrap}>
        <PageHeading section="about" leadKey={null} override={{ uz: settings.about_title_uz, ru: settings.about_title_ru }} />
        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            {text ? (
              <p className="text-[1.1rem] leading-[1.75] whitespace-pre-line sm:text-[1.2rem]">{text}</p>
            ) : (
              <p className="rounded-[18px] border border-dashed border-line p-8 text-muted">{t.about.empty}</p>
            )}
            <Link href="/contact" className="mt-10 inline-flex h-12 items-center gap-2 rounded-full bg-graphite px-6 font-medium text-white hover:bg-cobalt">
              {t.contact.page} <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <Photo
              src={photo ? mediaUrl(photo.path)! : "/images/storefront.jpg"}
              alt={photo ? loc(photo, "caption", locale) : t.hero.storefront}
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="aspect-[4/5] rounded-[20px] bg-black"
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
    <div className={wrap}>
      <PageHeading section="promo" />
      {promotions.length ? (
        <ul className="mt-12 grid gap-6 lg:grid-cols-2">
          {promotions.map((p) => {
            const category = categories.find((c) => c.id === p.category_id);
            const text = loc(p, "text", locale);
            return (
              <li key={p.id} className="flex flex-col overflow-hidden rounded-[24px] bg-white">
                {p.image_path && (
                  <Photo src={mediaUrl(p.image_path)!} alt="" sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[16/9]" />
                )}
                <div className="flex flex-1 flex-col p-7 sm:p-9">
                  <p className="flex flex-wrap items-center gap-2 text-[0.82rem]">
                    <span className="rounded-full bg-cobalt px-2.5 py-1 font-medium text-white">{t.promo.eyebrow}</span>
                    <PromoDates promo={p} className="inline-flex items-center gap-1.5 text-muted" />
                  </p>
                  <h2 className="mt-5 font-display text-[clamp(1.35rem,2.2vw,1.8rem)] leading-[1.08] font-light tracking-[-0.045em]">{loc(p, "title", locale)}</h2>
                  {text && <p className="mt-3 leading-relaxed whitespace-pre-line text-muted">{text}</p>}
                  {category && (
                    <Link href={`/products/${category.slug}`} className="mt-auto inline-flex w-fit items-center gap-2 pt-6 font-medium text-cobalt">
                      {loc(category, "name", locale)} <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-12 rounded-[18px] border border-dashed border-line p-8 text-muted">{t.promo.empty}</p>
      )}
    </div>
  );
}

export function GalleryView({ photos, videos }: { photos: GalleryPhoto[]; videos: Video[] }) {
  const { t } = useShop();
  return (
    <div className={wrap}>
      <PageHeading section="media" />
      {!photos.length && !videos.length && <p className="mt-12 rounded-[18px] border border-dashed border-line p-8 text-muted">{t.media.empty}</p>}
      {videos.length > 0 && (
        <section className="mt-14" aria-labelledby="videos-title">
          <h2 id="videos-title" className="font-display text-[1.4rem] font-light tracking-[-0.04em]">{t.media.videos}</h2>
          <ul className="mt-6 grid gap-8 md:grid-cols-2">
            {videos.map((v) => <li key={v.id}><VideoCard video={v} /></li>)}
          </ul>
        </section>
      )}
      {photos.length > 0 && (
        <section className="mt-14" aria-labelledby="photos-title">
          <h2 id="photos-title" className="mb-6 font-display text-[1.4rem] font-light tracking-[-0.04em]">{t.media.photos}</h2>
          <PhotoGrid photos={photos} />
        </section>
      )}
    </div>
  );
}

export function ContactView() {
  const { t, settings } = useShop();
  const { hours } = useContacts();
  return (
    <div className={wrap}>
      <PageHeading section="contact" titleKey="page" />
      <ContactList />
      {hours && (
        <div className="mt-10 flex gap-4 rounded-[20px] bg-white p-6 sm:p-8">
          <Clock className="mt-0.5 h-6 w-6 shrink-0 text-cobalt" />
          <div>
            <p className="text-[0.85rem] text-muted">{t.contact.hours}</p>
            <p className="mt-1 text-[1.05rem] whitespace-pre-line">{hours}</p>
          </div>
        </div>
      )}
      {settings.maps_url && (
        <a href={settings.maps_url} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-graphite px-6 font-medium text-white hover:bg-cobalt">
          {t.contact.locationAction} <ArrowUpRight className="h-4 w-4" />
        </a>
      )}
    </div>
  );
}
