"use client";

import Link from "next/link";
import { useState, ViewTransition } from "react";
import { SHOW_PRICES } from "@/lib/features";
import { formatPrice } from "@/lib/i18n";
import { mediaUrl } from "@/lib/media";
import { departmentOf, loc, type ProductWithImages, type Video } from "@/lib/types";
import { ChevronLeft, Phone, Telegram } from "./Icons";
import { Lightbox, VideoCard } from "./Media";
import { Photo } from "./Photo";
import { Availability, ProductCard } from "./ProductCard";
import { useContacts, useShop } from "./ShopProvider";

export function ProductDetail({
  product,
  related = [],
  preview,
  video,
}: {
  product: ProductWithImages;
  related?: ProductWithImages[];
  preview?: boolean;
  video?: Video | null;
}) {
  const { t, locale, categories } = useShop();
  const images = [...product.product_images].sort((a, b) => a.sort_order - b.sort_order);
  const [current, setCurrent] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const name = loc(product, "name", locale);
  const description = loc(product, "description", locale);
  const sub = categories.find((c) => c.id === product.category_id && c.parent_id);
  const category = departmentOf(categories, product.category_id);
  const { rows } = useContacts({ departmentId: category?.id });
  const img = images[current];
  const shape = img?.width && img.height ? img.width / img.height : 1;
  const actions = rows.filter((r) => r.href && r.key !== "location");

  return (
    <div className={`shell pb-10 sm:pb-24 ${preview ? "pt-6" : "pt-24 sm:pt-28"}`}>
      {!preview && (
        <Link href={category ? `/products/${category.slug}` : "/products"} className="inline-flex items-center gap-1.5 text-[0.9rem] text-muted transition-colors hover:text-graphite">
          <ChevronLeft className="h-4 w-4" /> {category ? loc(category, "name", locale) : t.product.back}
        </Link>
      )}
      <div className="mt-5 grid gap-8 lg:flex lg:items-start lg:gap-14 xl:gap-20">
        {/* The frame takes the photo's own shape, so nothing is cropped or padded. */}
        <div className="mx-auto w-full lg:mx-0 lg:max-w-[58%] lg:shrink-0" style={{ width: img ? `min(100%, calc(76svh * ${shape}))` : undefined }}>
          {img ? (
            <button type="button" onClick={() => setZoom(current)} className="block w-full" aria-label={`${t.media.open}: ${t.product.photo(current + 1, images.length)}`}>
              <ViewTransition name={`product-${product.id}`} share="morph" default="none">
                <div className="relative w-full overflow-hidden rounded-photo bg-stone" style={{ aspectRatio: shape }}>
                  {/* The list thumbnail is already in the browser: it shows at once, the full photo settles over it. */}
                  <Photo key={`${img.id}-t`} src={mediaUrl(img.thumb_path)!} alt="" sizes="(min-width: 1024px) 24vw, (min-width: 640px) 38vw, 68vw" className="absolute! inset-0" fit="contain" />
                  <Photo key={img.id} src={mediaUrl(img.path)!} alt={name} sizes="(min-width: 1024px) 58vw, 100vw" priority fit="contain" className="absolute! inset-0 bg-transparent!" />
                </div>
              </ViewTransition>
            </button>
          ) : (
            <div className="grid aspect-square place-items-center rounded-photo bg-stone text-muted">{t.products.noPhoto}</div>
          )}
          {images.length > 1 && (
            <ul className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6 sm:gap-3">
              {images.map((im, i) => (
                <li key={im.id}>
                  <button
                    type="button"
                    onClick={() => setCurrent(i)}
                    aria-label={t.product.photo(i + 1, images.length)}
                    aria-current={i === current}
                    className={`block w-full overflow-hidden rounded-photo ring-2 transition ${i === current ? "ring-cobalt" : "ring-transparent hover:ring-line"}`}
                  >
                    <Photo src={mediaUrl(im.thumb_path)!} alt="" sizes="120px" className="aspect-square" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:sticky lg:top-28 lg:max-w-[34rem] lg:flex-1">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {category && (
                <Link href={`/products/${category.slug}`} className="inline-flex rounded-full bg-cobalt-mist px-3 py-1 text-[0.82rem] font-medium text-cobalt">
                  {loc(category, "name", locale)}
                </Link>
              )}
              {sub && category && (
                <Link href={`/products/${category.slug}?s=${sub.slug}`} className="inline-flex rounded-full bg-white px-3 py-1 text-[0.82rem] text-graphite/80">
                  {loc(sub, "name", locale)}
                </Link>
              )}
              {product.is_new && <span className="rounded-full bg-gilt-soft px-3 py-1 text-[0.82rem] font-medium">{t.products.badgeNew}</span>}
              {product.is_featured && <span className="rounded-full bg-white px-3 py-1 text-[0.82rem] font-medium">{t.products.badgeFeatured}</span>}
            </div>
            <h1 className="mt-4 font-display text-[clamp(1.9rem,3.2vw,3rem)] leading-[1.06] font-normal tracking-[-0.028em] text-balance">{name}</h1>
            {SHOW_PRICES && <p className="mt-6 text-[1.6rem] font-semibold tracking-[-0.02em] tabular-nums">
              {product.price != null ? formatPrice(product.price, locale) : <span className="text-[1.25rem] font-medium text-cobalt">{t.products.priceOnRequest}</span>}
            </p>}
            <Availability value={product.availability} className="mt-3 text-[0.92rem]" />
            {description && (
              <div className="mt-8 border-t border-line pt-6">
                <h2 className="text-[0.85rem] text-muted">{t.product.description}</h2>
                <p className="mt-2 leading-relaxed whitespace-pre-line">{description}</p>
              </div>
            )}
            <div className={`mt-9 border-t border-gilt pt-7 ${!preview && actions.length > 0 && actions.length <= 2 ? "max-lg:hidden" : ""}`}>
              <p className="font-medium">{t.product.contactTitle}</p>
              <p className="mt-1 text-[0.92rem] text-muted">{t.product.contactLead}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                {actions.length ? (
                  actions.map((a, i) => (
                    <a
                      key={a.key}
                      href={a.href!}
                      target={a.href!.startsWith("http") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className={`btn ${i === 0 ? "btn-cobalt" : "btn-line"}`}
                    >
                      {a.action}
                    </a>
                  ))
                ) : (
                  <Link href="/contact" className="btn btn-cobalt">
                    {t.nav.contactCta}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {video && (video.video_path || video.external_url) && (
        <section className="mt-20 max-w-[900px]" aria-label={t.product.video}>
          <h2 className="mb-5 h-section">{t.product.video}</h2>
          <VideoCard video={video} />
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-24" aria-labelledby="related-title">
          <h2 id="related-title" className="h-section">{t.product.related}</h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-4 md:grid-cols-4 lg:gap-x-5">
            {related.map((p) => (
              <li key={p.id}><ProductCard product={p} showCategory={false} morph={false} /></li>
            ))}
          </ul>
        </section>
      )}

      {/* On phones the way to ask about the product stays under the thumb. */}
      {!preview && actions.length > 0 && (
        <div className="sticky bottom-3 z-40 mt-12 flex gap-2 rounded-full bg-glaze p-1.5 text-white shadow-[0_18px_40px_-16px_rgba(8,18,54,0.7)] lg:hidden">
          {actions.slice(0, 2).map((a, i) => (
            <a key={a.key} href={a.href!} target={a.href!.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className={`btn w-auto! min-w-0 flex-1 gap-1.5! px-2! text-[0.85rem]! ${i === 0 ? "btn-gilt" : ""}`}>
              {a.key === "telegram" ? <Telegram className="h-4 w-4 shrink-0" /> : a.key === "phone" ? <Phone className="h-4 w-4 shrink-0" /> : null}
              <span className="text-center leading-[1.15] whitespace-normal">{a.action}</span>
            </a>
          ))}
        </div>
      )}

      {zoom != null && (
        <Lightbox
          photos={images.map((im) => ({ src: mediaUrl(im.path)!, alt: name, w: im.width, h: im.height }))}
          index={zoom}
          onClose={() => setZoom(null)}
        />
      )}
    </div>
  );
}
