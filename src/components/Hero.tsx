"use client";

import Link from "next/link";
import { formatPrice } from "@/lib/i18n";
import { mediaUrl } from "@/lib/media";
import { loc, mainImage, type GalleryPhoto, type ProductWithImages } from "@/lib/types";
import { ArrowDown } from "./Icons";
import { Photo } from "./Photo";
import { useShop } from "./ShopProvider";

const d = (ms: number) => ({ animationDelay: `${ms}ms` });

// The client's own shelf photos, used until the owner uploads replacements.
const FALLBACK_TILES = ["/images/store-wall.jpg", "/images/shelf-cookware.jpg"];

export function Hero({ featured, gallery }: { featured: ProductWithImages[]; gallery: GalleryPhoto[] }) {
  const { t, locale, settings } = useShop();
  const customTitle = loc(settings, "hero_title", locale);
  const lead = loc(settings, "hero_text", locale) || t.hero.lead;
  const heroSrc = mediaUrl(settings.hero_image_path) ?? "/images/storefront.jpg";

  type Tile = { key: string; src: string; alt: string; href: string; title?: string; price?: string };
  const tiles: Tile[] = featured
    .filter((p) => p.product_images.length)
    .slice(0, 2)
    .map((p) => ({
      key: p.id,
      src: mediaUrl(mainImage(p)!.thumb_path)!,
      alt: loc(p, "name", locale),
      href: `/products/${p.id}`,
      title: loc(p, "name", locale),
      price: p.price != null ? formatPrice(p.price, locale) : t.products.priceOnRequest,
    }));
  for (const g of gallery) {
    if (tiles.length >= 2) break;
    tiles.push({ key: g.id, src: mediaUrl(g.thumb_path)!, alt: loc(g, "caption", locale), href: "/gallery" });
  }
  for (const src of FALLBACK_TILES) {
    if (tiles.length >= 2) break;
    tiles.push({ key: src, src, alt: "", href: "/gallery" });
  }

  return (
    <section id="top" className="relative pt-[104px] sm:pt-[120px] lg:pt-[136px]">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 sm:gap-10 lg:grid-cols-12 lg:items-end lg:gap-8">
          <h1
            key={locale}
            className="font-display text-[clamp(2.1rem,4.6vw,4.25rem)] leading-[1.02] font-light tracking-[-0.055em] text-balance text-graphite lg:col-span-8"
          >
            {customTitle ? (
              <span className="line-mask">
                <span className="line-rise" style={d(60)}>{customTitle}</span>
              </span>
            ) : (
              <>
                <span className="line-mask"><span className="line-rise" style={d(60)}>{t.hero.l1}</span></span>
                <span className="line-mask"><span className="line-rise" style={d(170)}>{t.hero.l2}</span></span>
                <span className="line-mask"><span className="line-rise" style={d(280)}>{t.hero.l3}</span></span>
              </>
            )}
          </h1>

          <div className="lg:col-span-4 lg:pb-3">
            <p className="fade-in max-w-[34rem] text-[1.05rem] leading-[1.65] whitespace-pre-line text-muted sm:text-[1.1rem]" style={d(650)}>
              {lead}
            </p>
            <div className="fade-in mt-7 flex flex-wrap gap-3" style={d(780)}>
              <Link
                href="/products"
                className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-graphite px-6 text-[0.95rem] font-medium text-white transition-colors duration-300 hover:bg-cobalt"
              >
                {t.hero.primary}
                <ArrowDown className="h-4 w-4 -rotate-90 transition-transform duration-500 ease-out-soft group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-12 items-center rounded-full border border-graphite/20 px-6 text-[0.95rem] font-medium transition-colors duration-300 hover:border-graphite"
              >
                {t.hero.secondary}
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-3 sm:mt-16 sm:gap-4 lg:mt-16 lg:grid-cols-12 lg:gap-5">
          <div
            className="unveil col-span-2 aspect-[4/3] overflow-hidden rounded-[20px] sm:aspect-[16/9] lg:col-span-8 lg:aspect-auto lg:h-[min(62vh,640px)]"
            style={d(420)}
          >
            <Photo
              src={heroSrc}
              alt={t.hero.storefront}
              sizes="(min-width: 1024px) 66vw, 100vw"
              priority
              className="h-full w-full bg-black"
              imgClassName={settings.hero_image_path ? "" : "object-[50%_62%]"}
            />
          </div>
          <div className="col-span-2 grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-4 lg:grid-cols-1 lg:grid-rows-2 lg:gap-5">
            {tiles.map((tile, i) => (
              <Link
                key={tile.key}
                href={tile.href}
                className="unveil group relative block aspect-[4/5] overflow-hidden rounded-[20px] lg:aspect-auto"
                style={d(620 + i * 160)}
              >
                <Photo
                  src={tile.src}
                  alt={tile.alt}
                  sizes="(min-width: 1024px) 30vw, 50vw"
                  className="h-full w-full"
                  imgClassName="transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.04]"
                />
                {tile.title && (
                  <div className="absolute inset-x-2.5 bottom-2.5 rounded-[14px] bg-white/90 p-3 backdrop-blur-md sm:inset-x-3 sm:bottom-3 sm:p-4">
                    <p className="line-clamp-2 text-[0.85rem] leading-snug font-medium sm:text-[0.95rem]">{tile.title}</p>
                    <p className="mt-0.5 text-[0.8rem] text-muted tabular-nums sm:text-[0.85rem]">{tile.price}</p>
                  </div>
                )}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
