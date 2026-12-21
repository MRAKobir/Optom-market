"use client";

import Link from "next/link";
import { useState } from "react";
import { formatPrice } from "@/lib/i18n";
import { mediaUrl } from "@/lib/media";
import { departmentOf, loc, type ProductWithImages, type Video } from "@/lib/types";
import { ArrowUpRight, ChevronLeft } from "./Icons";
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
  const actions = rows.filter((r) => r.href && r.key !== "location");

  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-[104px] pb-24 sm:px-8 sm:pt-[120px] sm:pb-32 lg:px-12">
      {!preview && (
        <Link href={category ? `/products/${category.slug}` : "/products"} className="inline-flex items-center gap-1.5 text-[0.9rem] text-muted transition-colors hover:text-graphite">
          <ChevronLeft className="h-4 w-4" /> {category ? loc(category, "name", locale) : t.product.back}
        </Link>
      )}
      <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          {img ? (
            <button type="button" onClick={() => setZoom(current)} className="block w-full" aria-label={`${t.media.open}: ${t.product.photo(current + 1, images.length)}`}>
              {/* contain: the product is shown whole, at its true proportions */}
              <Photo
                key={img.id}
                src={mediaUrl(img.path)!}
                alt={name}
                sizes="(min-width: 1024px) 58vw, 100vw"
                priority
                fit="contain"
                className="fade-in aspect-square rounded-[20px] bg-white"
              />
            </button>
          ) : (
            <div className="grid aspect-square place-items-center rounded-[20px] bg-stone text-muted">{t.products.noPhoto}</div>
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
                    className={`block w-full overflow-hidden rounded-[12px] ring-2 transition ${i === current ? "ring-graphite" : "ring-transparent hover:ring-line"}`}
                  >
                    <Photo src={mediaUrl(im.thumb_path)!} alt="" sizes="120px" className="aspect-square" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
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
              {product.is_new && <span className="rounded-full bg-cobalt px-3 py-1 text-[0.78rem] font-semibold text-white uppercase">{t.products.badgeNew}</span>}
              {product.is_featured && <span className="rounded-full bg-white px-3 py-1 text-[0.78rem] font-semibold">{t.products.badgeFeatured}</span>}
            </div>
            <h1 className="mt-4 font-display text-[clamp(1.6rem,2.8vw,2.3rem)] leading-[1.1] font-light tracking-[-0.045em] text-balance">{name}</h1>
            <p className="mt-5 text-[1.35rem] font-semibold tracking-[-0.02em] tabular-nums">
              {product.price != null ? formatPrice(product.price, locale) : <span className="text-[1.05rem] font-medium text-cobalt">{t.products.priceOnRequest}</span>}
            </p>
            <Availability value={product.availability} className="mt-3 text-[0.92rem]" />
            {description && (
              <div className="mt-8 border-t border-line pt-6">
                <h2 className="text-[0.85rem] text-muted">{t.product.description}</h2>
                <p className="mt-2 leading-relaxed whitespace-pre-line">{description}</p>
              </div>
            )}
            <div className="mt-8 rounded-[20px] bg-white p-6">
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
                      className={`inline-flex h-12 items-center gap-2 rounded-full px-6 text-[0.95rem] font-medium transition-colors ${
                        i === 0 ? "bg-cobalt text-white hover:bg-cobalt-deep" : "border border-graphite/20 hover:border-graphite"
                      }`}
                    >
                      {a.action} <ArrowUpRight className="h-4 w-4" />
                    </a>
                  ))
                ) : (
                  <Link href="/contact" className="inline-flex h-12 items-center rounded-full bg-cobalt px-6 text-[0.95rem] font-medium text-white">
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
          <h2 className="mb-5 font-display text-[clamp(1.3rem,2.2vw,1.7rem)] font-light tracking-[-0.04em]">{t.product.video}</h2>
          <VideoCard video={video} />
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-24" aria-labelledby="related-title">
          <h2 id="related-title" className="font-display text-[clamp(1.4rem,2.4vw,1.9rem)] font-light tracking-[-0.045em]">{t.product.related}</h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-4 md:grid-cols-4 lg:gap-x-5">
            {related.map((p) => (
              <li key={p.id}><ProductCard product={p} /></li>
            ))}
          </ul>
        </section>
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
