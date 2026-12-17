"use client";

import { Clock, Pin, Route } from "./Icons";
import { Photo } from "./Photo";
import { useShop } from "./ShopProvider";

export function Store() {
  const { t } = useShop();
  const rows = [
    { Icon: Clock, label: t.store.hoursLabel, value: t.store.hours },
    { Icon: Pin, label: t.store.addressLabel, value: t.store.address },
    { Icon: Route, label: t.store.parkingLabel, value: t.store.parking },
  ];

  return (
    <section id="store" aria-labelledby="store-title" className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-40">
      {/* Dark panel frames the in-store photo */}
      <div className="grid overflow-hidden rounded-[28px] bg-graphite text-white lg:grid-cols-12">
        <div className="p-3 sm:p-4 lg:col-span-7">
          <Photo
            src="/images/shelf-appliances.jpg"
            alt="Store shelves with blenders, waffle makers, thermoses and cookware"
            sizes="(min-width: 1024px) 56vw, 100vw"
            className="aspect-[4/3] h-full w-full rounded-[20px] bg-black lg:aspect-auto lg:min-h-[560px]"
            imgClassName="object-cover"
          />
        </div>

        <div className="flex flex-col p-7 pt-6 sm:p-12 lg:col-span-5 lg:py-14 lg:pr-14 lg:pl-8">
          <h2 id="store-title" className="font-display text-[clamp(1.9rem,4vw,3.2rem)] leading-[1.04] font-light tracking-[-0.05em] text-balance">
            {t.store.title}
          </h2>
          <p className="mt-5 text-[1.05rem] leading-relaxed text-white/70">{t.store.lead}</p>

          <dl className="mt-10 border-b border-white/15">
            {rows.map(({ Icon, label, value }) => (
              <div key={label} className="flex gap-4 border-t border-white/15 py-5">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-cobalt-mist" />
                <div>
                  <dt className="text-[0.82rem] text-white/55">{label}</dt>
                  <dd className="mt-1 text-[1.02rem] leading-snug">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-[0.78rem] text-white/50">
            <span className="rounded bg-white/10 px-1.5 py-0.5">{t.store.placeholder}</span>
          </p>

          <a
            href="#contact"
            className="mt-8 inline-flex h-12 w-fit items-center rounded-full bg-white px-6 text-[0.95rem] font-medium text-graphite transition-colors duration-300 hover:bg-cobalt-mist lg:mt-auto"
          >
            {t.store.directions}
          </a>
        </div>
      </div>
    </section>
  );
}
