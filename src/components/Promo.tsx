"use client";

import Link from "next/link";
import { formatDay } from "@/lib/i18n";
import { mediaUrl } from "@/lib/media";
import { loc, type Promotion } from "@/lib/types";
import { Girih } from "./Girih";
import { ArrowUpRight } from "./Icons";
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
  const img = mediaUrl(promo.image_path) ?? "/images/shelf-cookware.jpg";
  const category = categories.find((c) => c.id === promo.category_id);
  const href = category ? `/products/${category.slug}` : "/promotions";
  const text = loc(promo, "text", locale);

  return (
    <section aria-labelledby="promo-title" className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8 sm:pb-32 lg:px-12 lg:pb-40">
      <div className="relative grid overflow-hidden rounded-[28px] bg-cobalt text-white lg:grid-cols-12">
        <Girih className="pointer-events-none absolute inset-0 h-full w-full text-white/[0.07]" />
        <div className="relative flex flex-col justify-between gap-10 p-7 sm:p-12 lg:col-span-6 lg:p-16">
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 px-3.5 py-1.5 text-[0.82rem] text-white/85">
            {t.promo.eyebrow}
            <PromoDates promo={promo} className="text-white/65" />
          </p>
          <div>
            <h2 id="promo-title" className="font-display text-[clamp(1.7rem,3.2vw,2.75rem)] leading-[1.02] font-light tracking-[-0.05em] text-balance">
              {loc(promo, "title", locale)}
            </h2>
            {text && <p className="mt-5 max-w-[30rem] text-[1rem] leading-relaxed whitespace-pre-line text-white/75 sm:text-[1.08rem]">{text}</p>}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={href}
                className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-6 text-[0.95rem] font-medium text-cobalt transition-colors duration-300 hover:bg-cobalt-mist"
              >
                {t.promo.cta}
                <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-out-soft group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              {count > 1 && (
                <Link href="/promotions" className="inline-flex h-12 items-center rounded-full border border-white/30 px-6 text-[0.95rem] font-medium hover:border-white">
                  {t.promo.all}
                </Link>
              )}
            </div>
          </div>
        </div>
        <div className="relative min-h-[300px] p-3 pt-0 sm:min-h-[380px] sm:p-4 sm:pt-0 lg:col-span-6 lg:p-4 lg:pl-0">
          <Photo src={img} alt="" sizes="(min-width: 1024px) 50vw, 100vw" className="h-full min-h-[288px] w-full rounded-[20px] sm:min-h-[364px] lg:min-h-[520px]" />
        </div>
      </div>
    </section>
  );
}
