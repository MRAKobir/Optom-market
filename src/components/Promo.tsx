"use client";

import { Girih } from "./Girih";
import { ArrowUpRight } from "./Icons";
import { Photo } from "./Photo";
import { useShop } from "./ShopProvider";

export function Promo() {
  const { t, showCategory } = useShop();
  return (
    <section aria-labelledby="promo-title" className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-8 sm:pb-32 lg:px-12 lg:pb-40">
      <div className="relative grid overflow-hidden rounded-[28px] bg-cobalt text-white lg:grid-cols-12">
        <Girih className="pointer-events-none absolute inset-0 h-full w-full text-white/[0.07]" />
        <div className="relative flex flex-col justify-between gap-10 p-7 sm:p-12 lg:col-span-6 lg:p-16">
          <p className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 px-3.5 py-1.5 text-[0.82rem] text-white/85">
            {t.promo.eyebrow}
          </p>
          <div>
            <h2 id="promo-title" className="font-display text-[clamp(2rem,4.6vw,4rem)] leading-[1.02] font-light tracking-[-0.05em] text-balance">
              {t.promo.title}
            </h2>
            <p className="mt-5 max-w-[30rem] text-[1rem] leading-relaxed text-white/75 sm:text-[1.08rem]">{t.promo.body}</p>
            <button
              type="button"
              onClick={() => showCategory("kitchen")}
              className="group mt-8 inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-6 text-[0.95rem] font-medium text-cobalt transition-colors duration-300 hover:bg-cobalt-mist"
            >
              {t.promo.cta}
              <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-out-soft group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
        <div className="relative min-h-[300px] p-3 pt-0 sm:min-h-[380px] sm:p-4 sm:pt-0 lg:col-span-6 lg:p-4 lg:pl-0">
          <Photo
            src="/images/shelf-cookware.jpg"
            alt="Shelves of boxed cookware and kitchen appliances in the store"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="h-full min-h-[288px] w-full rounded-[20px] sm:min-h-[364px] lg:min-h-[520px]"
          />
        </div>
      </div>
    </section>
  );
}
