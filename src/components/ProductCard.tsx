"use client";

import Link from "next/link";
import { formatPrice } from "@/lib/i18n";
import { mediaUrl } from "@/lib/media";
import { loc, mainImage, type ProductWithImages } from "@/lib/types";
import { Photo } from "./Photo";
import { useShop } from "./ShopProvider";

export function ProductCard({ product, priority }: { product: ProductWithImages; priority?: boolean }) {
  const { t, locale, categories } = useShop();
  const img = mainImage(product);
  const category = categories.find((c) => c.id === product.category_id);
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
      </div>
    </article>
  );
}
