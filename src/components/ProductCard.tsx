"use client";

import Link from "next/link";
import { ViewTransition } from "react";
import { SHOW_AVAILABILITY, SHOW_PRICES } from "@/lib/features";
import { formatPrice } from "@/lib/i18n";
import { mediaUrl } from "@/lib/media";
import { departmentOf, loc, mainImage, type ProductWithImages } from "@/lib/types";
import { Photo } from "./Photo";
import { useShop } from "./ShopProvider";

export function ProductCard({
  product,
  priority,
  feature = false,
  morph = true,
  showCategory = true,
}: {
  product: ProductWithImages;
  priority?: boolean;
  /** Large card: the photo fills the height it is given on desktop. */
  feature?: boolean;
  morph?: boolean;
  showCategory?: boolean;
}) {
  const { t, locale, categories } = useShop();
  const img = mainImage(product);
  const category = categories.find((c) => c.id === product.category_id) ?? departmentOf(categories, product.category_id);
  const name = loc(product, "name", locale);
  const frame = `rounded-photo aspect-square ${feature ? "lg:aspect-auto lg:h-full" : ""}`;

  const photo = img ? (
    <Photo
      src={mediaUrl(feature ? img.path : img.thumb_path)!}
      alt={name}
      sizes={feature ? "(min-width: 1024px) 48vw, 68vw" : "(min-width: 1024px) 24vw, (min-width: 640px) 38vw, 68vw"}
      priority={priority}
      className={frame}
      imgClassName="transition-transform duration-[1.1s] ease-out-soft group-hover:scale-[1.035]"
    />
  ) : (
    <div className={`grid place-items-center bg-stone text-[0.85rem] text-muted ${frame}`}>{t.products.noPhoto}</div>
  );

  return (
    <article className="group relative flex h-full flex-col">
      <div className={`relative ${feature ? "lg:min-h-0 lg:flex-1" : ""}`}>
        {morph && img ? <ViewTransition name={`product-${product.id}`} share="morph" default="none">{photo}</ViewTransition> : photo}
        {(product.is_new || product.is_featured) && (
          <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
            {product.is_new && <span className="rounded-full bg-gilt-soft px-3 py-1 text-[0.8rem] font-medium text-graphite">{t.products.badgeNew}</span>}
            {product.is_featured && <span className="rounded-full bg-white px-3 py-1 text-[0.8rem] font-medium text-graphite">{t.products.badgeFeatured}</span>}
          </div>
        )}
      </div>
      <div className={`flex flex-col pt-3.5 ${feature ? "" : "flex-1"}`}>
        {showCategory && category && <p className="mb-1 text-[0.82rem] text-muted">{loc(category, "name", locale)}</p>}
        <h3 className={`leading-snug ${feature ? "text-[1rem] lg:font-display lg:text-[1.6rem] lg:leading-[1.15] lg:tracking-[-0.018em]" : "text-[1rem]"}`}>
          <Link href={`/products/${product.id}`} className="transition-colors duration-300 group-hover:text-cobalt after:absolute after:inset-0 after:content-['']">
            {name}
          </Link>
        </h3>
        {(SHOW_PRICES || SHOW_AVAILABILITY) && (
          <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pt-2">
            {SHOW_PRICES && <p className={`font-semibold tracking-[-0.01em] tabular-nums ${feature ? "text-[1.02rem] lg:text-[1.2rem]" : "text-[1.02rem]"}`}>
              {product.price != null ? formatPrice(product.price, locale) : <span className="text-[0.92rem] font-medium text-cobalt">{t.products.priceOnRequest}</span>}
            </p>}
            <Availability value={product.availability} className="" />
          </div>
        )}
      </div>
    </article>
  );
}

export function Availability({ value, className = "mt-1.5" }: { value: ProductWithImages["availability"]; className?: string }) {
  const { t } = useShop();
  if (!SHOW_AVAILABILITY || value === "hidden" || !value) return null;
  const on = value === "available";
  return (
    <p className={`flex items-center gap-1.5 text-[0.84rem] text-muted ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${on ? "bg-emerald-600" : "bg-stone-deep"}`} aria-hidden="true" />
      {on ? t.products.available : t.products.out_of_stock}
    </p>
  );
}
