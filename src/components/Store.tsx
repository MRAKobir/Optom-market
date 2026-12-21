"use client";

import Link from "next/link";
import { mediaUrl } from "@/lib/media";
import type { GalleryPhoto } from "@/lib/types";
import { Clock, Pin } from "./Icons";
import { Photo } from "./Photo";
import { useContacts, useShop } from "./ShopProvider";

export function Store({ photo }: { photo?: GalleryPhoto }) {
  const { t, settings } = useShop();
  const { address, hours } = useContacts();
  const rows = [
    hours && { Icon: Clock, label: t.store.hours, value: hours },
    address && { Icon: Pin, label: t.store.address, value: address },
  ].filter(Boolean) as { Icon: typeof Clock; label: string; value: string }[];
  const src = photo ? mediaUrl(photo.path)! : "/images/shelf-appliances.jpg";

  return (
    <section id="store" aria-labelledby="store-title" className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-40">
      <div className="grid overflow-hidden rounded-[28px] bg-graphite text-white lg:grid-cols-12">
        <div className="p-3 sm:p-4 lg:col-span-7">
          <Photo src={src} alt="" sizes="(min-width: 1024px) 56vw, 100vw" className="aspect-[4/3] h-full w-full rounded-[20px] bg-black lg:aspect-auto lg:min-h-[560px]" />
        </div>
        <div className="flex flex-col p-7 pt-6 sm:p-12 lg:col-span-5 lg:py-14 lg:pr-14 lg:pl-8">
          <h2 id="store-title" className="font-display text-[clamp(1.6rem,2.8vw,2.5rem)] leading-[1.04] font-light tracking-[-0.05em] text-balance">
            {t.store.title}
          </h2>
          <p className="mt-5 text-[1.05rem] leading-relaxed text-white/70">{t.store.lead}</p>
          {rows.length > 0 ? (
            <dl className="mt-10 border-b border-white/15">
              {rows.map(({ Icon, label, value }) => (
                <div key={label} className="flex gap-4 border-t border-white/15 py-5">
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-cobalt-mist" />
                  <div>
                    <dt className="text-[0.82rem] text-white/55">{label}</dt>
                    <dd className="mt-1 text-[1.02rem] leading-snug whitespace-pre-line">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-10 border-t border-white/15 pt-5 text-white/55">{t.store.soon}</p>
          )}
          {settings.maps_url ? (
            <a
              href={settings.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex h-12 w-fit items-center rounded-full bg-white px-6 text-[0.95rem] font-medium text-graphite transition-colors duration-300 hover:bg-cobalt-mist lg:mt-auto"
            >
              {t.store.directions}
            </a>
          ) : (
            <Link href="/contact" className="mt-8 inline-flex h-12 w-fit items-center rounded-full bg-white px-6 text-[0.95rem] font-medium text-graphite transition-colors duration-300 hover:bg-cobalt-mist lg:mt-auto">
              {t.contact.page}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
