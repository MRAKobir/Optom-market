"use client";

import Link from "next/link";
import { mediaUrl } from "@/lib/media";
import type { GalleryPhoto } from "@/lib/types";
import { Photo } from "./Photo";
import { useContacts, useShop } from "./ShopProvider";

/** The shop itself: photo to the edge of the screen, how to get there beside
 *  it. The owner's own shop photo (admin, shop photos) replaces the default. */
export function Store({ photo }: { photo?: GalleryPhoto }) {
  const { t, settings } = useShop();
  const { address, hours } = useContacts();
  const rows = [
    { label: t.store.hours, value: hours },
    { label: t.store.address, value: address },
  ].filter((r) => r.value);

  return (
    <section id="store" aria-labelledby="store-title" className="grid bg-glaze text-white lg:grid-cols-2">
      <Photo
        src={photo ? mediaUrl(photo.path)! : "/images/store-wall.jpg"}
        alt=""
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="aspect-[4/3] bg-glaze-deep lg:aspect-auto lg:min-h-[640px]"
      />
      <div className="flex flex-col justify-center px-5 py-14 sm:px-8 sm:py-20 lg:px-16 xl:px-24">
        <h2 id="store-title" className="h-section max-w-[14ch]">{t.store.title}</h2>
        <p className="mt-5 max-w-[32rem] text-[1.05rem] leading-[1.65] text-white/75">{t.store.lead}</p>
        {rows.length > 0 ? (
          <dl className="mt-10 grid max-w-[34rem] gap-7 border-t border-gilt/60 pt-7 sm:grid-cols-[auto_1fr] sm:gap-x-12">
            {rows.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-[0.88rem] text-white/60">{label}</dt>
                <dd className="mt-1.5 text-[1.08rem] leading-snug whitespace-pre-line">{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-10 border-t border-gilt/60 pt-6 text-white/60">{t.store.soon}</p>
        )}
        {settings.maps_url ? (
          <a href={settings.maps_url} target="_blank" rel="noopener noreferrer" className="btn btn-gilt mt-10">{t.store.directions}</a>
        ) : (
          <Link href="/contact" className="btn btn-gilt mt-10">{t.contact.page}</Link>
        )}
      </div>
    </section>
  );
}
