"use client";

import Link from "next/link";
import { formatPrice } from "@/lib/i18n";
import { mediaUrl } from "@/lib/media";
import { departmentOf, loc, mainImage, type ProductWithImages } from "@/lib/types";
import { Photo } from "./Photo";
import { useShop } from "./ShopProvider";

export function ProductCard({ product, priority }: { product: ProductWithImages; priority?: boolean }) {
  const { t, locale, categories } = useShop();
  const img = mainImage(product);
  const category = categories.find((c) => c.id === product.category_id) ?? departmentOf(categories, product.category_id);
  const name = loc(product, "name", locale);

  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative overflow-hidden rounded-[16px]">
        {img ? (
          <Photo
            src={mediaUrl(img.thumb_path)!}
            alt={name}
            sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
            priority={priority}
            className="aspect-[4/5]"
            imgClassName="transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.05]"
          />
        ) : (
          <div className="grid aspect-[4/5] place-items-center rounded-[16px] bg-stone text-[0.85rem] text-muted">
            {t.products.noPhoto}
          </div>
        )}
        {(product.is_new || product.is_featured) && (
          <div className="pointer-events-none absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 sm:top-3 sm:left-3">
            {product.is_new && <span className="rounded-full bg-cobalt px-2.5 py-1 text-[0.72rem] font-semibold tracking-wide text-white uppercase">{t.products.badgeNew}</span>}
            {product.is_featured && <span className="rounded-full bg-white/95 px-2.5 py-1 text-[0.72rem] font-semibold text-graphite shadow-sm backdrop-blur">{t.products.badgeFeatured}</span>}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-4">
        {category && <p className="text-[0.78rem] text-muted">{loc(category, "name", locale)}</p>}
        <h3 className="mt-1 text-[0.98rem] leading-snug font-medium sm:text-[1.05rem]">
          <Link href={`/products/${product.id}`} className="after:absolute after:inset-0 after:content-['']">
            {name}
          </Link>
        </h3>
        <p className="mt-auto pt-3 text-[1rem] font-semibold tracking-[-0.01em] tabular-nums">
          {product.price != null ? (
            formatPrice(product.price, locale)
          ) : (
            <span className="text-[0.88rem] font-medium text-cobalt">{t.products.priceOnRequest}</span>
          )}
        </p>
        <Availability value={product.availability} />
      </div>
    </article>
  );
}

export function Availability({ value, className = "mt-1.5" }: { value: ProductWithImages["availability"]; className?: string }) {
  const { t } = useShop();
  if (value === "hidden" || !value) return null;
  const on = value === "available";
  return (
    <p className={`flex items-center gap-1.5 text-[0.8rem] ${on ? "text-emerald-700" : "text-muted"} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${on ? "bg-emerald-600" : "bg-stone-deep"}`} aria-hidden="true" />
      {on ? t.products.available : t.products.out_of_stock}
    </p>
  );
}
