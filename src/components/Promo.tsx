"use client";

import Link from "next/link";
import { formatDay } from "@/lib/i18n";
import { mediaUrl } from "@/lib/media";
import { loc, type Promotion } from "@/lib/types";
import { Girih } from "./Girih";
import { Photo } from "./Photo";
import { useShop } from "./ShopProvider";

export function PromoDates({ promo, className = "" }: { promo: Promotion; className?: string }) {
  const { t, locale } = useShop();
  if (!promo.starts_on && !promo.ends_on) return null;
  const parts = [
    promo.starts_on && t.promo.from(formatDay(promo.starts_on, locale)),
    promo.ends_on && t.promo.until(formatDay(promo.ends_on, locale)),
  ].filter(Boolean);
  return <span className={className}>{parts.join(" ")}</span>;
}

/** Homepage banner: the owner's first active promotion. Hidden when there is none. */
export function Promo({ promo, count }: { promo: Promotion | undefined; count: number }) {
  const { t, locale, categories } = useShop();
  if (!promo) return null;
  const img = mediaUrl(promo.image_path) ?? "/images/store-wall.jpg";
  const category = categories.find((c) => c.id === promo.category_id);
  const href = category ? `/products/${category.slug}` : "/promotions";
  const text = loc(promo, "text", locale);

  return (
    <section aria-labelledby="promo-title" className="relative isolate overflow-hidden bg-cobalt text-white">
      <Girih className="pointer-events-none absolute inset-0 -z-10 h-full w-full text-white/[0.06]" />
      <div className="grid lg:grid-cols-2">
        <Photo src={img} alt="" sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[4/3] bg-cobalt-deep lg:order-2 lg:aspect-auto lg:min-h-[560px]" />
        <div className="flex flex-col justify-center px-5 py-14 sm:px-8 sm:py-20 lg:px-12 xl:pl-[max(3rem,calc((100vw-1480px)/2+3rem))]">
          <PromoDates promo={promo} className="mb-5 w-fit rounded-full bg-gilt-soft px-4 py-1.5 text-[0.92rem] font-medium text-graphite" />
          <h2 id="promo-title" className="h-section max-w-[18ch]">{loc(promo, "title", locale)}</h2>
          {text && <p className="mt-5 max-w-[32rem] text-[1.05rem] leading-relaxed whitespace-pre-line text-white/80">{text}</p>}
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href={href} className="btn btn-gilt">{t.promo.cta}</Link>
            {count > 1 && <Link href="/promotions" className="btn btn-line">{t.promo.all}</Link>}
          </div>
        </div>
      </div>
    </section>
  );
}
