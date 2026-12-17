"use client";

import { products } from "@/lib/catalog";
import { formatPrice } from "@/lib/i18n";
import { ArrowDown } from "./Icons";
import { Photo } from "./Photo";
import { useShop } from "./ShopProvider";

const d = (ms: number) => ({ animationDelay: `${ms}ms` });

export function Hero() {
  const { t, locale } = useShop();
  const featured = [products[0], products[3]];

  return (
    <section id="top" className="relative pt-[104px] sm:pt-[120px] lg:pt-[136px]">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-8 sm:gap-10 lg:grid-cols-12 lg:items-end lg:gap-8">
        <h1
          key={locale}
          className="font-display lg:col-span-8 text-[clamp(2.35rem,6.6vw,6.6rem)] leading-[0.98] font-light tracking-[-0.055em] text-graphite"
        >
          <span className="line-mask"><span className="line-rise" style={d(60)}>{t.hero.l1}</span></span>
          <span className="line-mask"><span className="line-rise" style={d(170)}>{t.hero.l2}</span></span>
          <span className="line-mask">
            <span className="line-rise" style={d(280)}>{t.hero.l3}</span>
          </span>
        </h1>

          <div className="lg:col-span-4 lg:pb-3">
            <p className="fade-in max-w-[34rem] text-[1.05rem] leading-[1.65] text-muted sm:text-[1.1rem]" style={d(650)}>
              {t.hero.lead}
            </p>
            <div className="fade-in mt-7 flex flex-wrap gap-3" style={d(780)}>
              <a
                href="#departments"
                className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-graphite px-6 text-[0.95rem] font-medium text-white transition-colors duration-300 hover:bg-cobalt"
              >
                {t.hero.primary}
                <ArrowDown className="h-4 w-4 transition-transform duration-500 ease-out-soft group-hover:translate-y-0.5" />
              </a>
              <a
                href="#store"
                className="inline-flex h-12 items-center rounded-full border border-graphite/20 px-6 text-[0.95rem] font-medium transition-colors duration-300 hover:border-graphite"
              >
                {t.hero.secondary}
              </a>
            </div>
          </div>
        </div>

        {/* The shelf: one wide scene and two products, unveiled in sequence */}
        <div className="mt-12 grid grid-cols-2 gap-3 sm:mt-16 sm:gap-4 lg:mt-16 lg:grid-cols-12 lg:gap-5">
          <div
            className="unveil col-span-2 aspect-[4/3] overflow-hidden rounded-[20px] sm:aspect-[16/9] lg:col-span-8 lg:aspect-auto lg:h-[min(62vh,640px)]"
            style={d(420)}
          >
            <Photo
              src="/images/storefront.jpg"
              alt="The market's storefront in the evening, with illuminated signs"
              sizes="(min-width: 1024px) 66vw, 100vw"
              priority
              className="h-full w-full bg-black"
              imgClassName="object-[50%_62%]"
            />
          </div>
          <div className="col-span-2 grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-4 lg:grid-cols-1 lg:grid-rows-2 lg:gap-5">
            {featured.map((p, i) => (
              <a
                key={p.id}
                href="#products"
                className="unveil group relative block aspect-[4/5] overflow-hidden rounded-[20px] lg:aspect-auto"
                style={d(620 + i * 160)}
              >
                <Photo
                  src={p.image}
                  alt={p.name[locale]}
                  sizes="(min-width: 1024px) 30vw, 50vw"
                  priority
                  className="h-full w-full"
                  imgClassName="transition-transform duration-[1.2s] ease-out-soft group-hover:scale-[1.04]"
                />
                <div className="absolute inset-x-2.5 bottom-2.5 rounded-[14px] bg-white/90 p-3 backdrop-blur-md sm:inset-x-3 sm:bottom-3 sm:p-4">
                  {i === 0 && (
                    <span className="mb-1.5 hidden rounded-full bg-cobalt-mist sm:inline-block px-2 py-0.5 text-[0.7rem] font-medium text-cobalt">
                      {t.hero.tagNew}
                    </span>
                  )}
                  <p className="text-[0.85rem] leading-snug font-medium sm:text-[0.95rem]">{p.name[locale]}</p>
                  <p className="mt-0.5 text-[0.8rem] text-muted tabular-nums sm:text-[0.85rem]">
                    {formatPrice(p.price, locale)}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
