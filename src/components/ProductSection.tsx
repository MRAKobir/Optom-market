"use client";

import Link from "next/link";
import type { ProductWithImages } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { SectionHeading } from "./SectionHeading";

/** A curated homepage shelf. Five products make a composed layout (one large,
 *  four around it, mirrored by `flip`); any other number is an even row.
 *  Below desktop width it scrolls sideways so the homepage stays short. */
export function ProductSection({
  id,
  title,
  lead,
  products,
  href,
  linkLabel,
  flip = false,
  morph = false,
}: {
  id: string;
  title: string;
  lead?: string;
  products: ProductWithImages[];
  href: string;
  linkLabel: string;
  flip?: boolean;
  /** Animate the photo into the product page. Only one card per product may do so. */
  morph?: boolean;
}) {
  if (!products.length) return null;
  const composed = products.length === 5;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="py-14 sm:py-20 lg:py-24">
      <div className="shell">
        <SectionHeading id={`${id}-title`} title={title} lead={lead} aside={<Link href={href} className="link-line mb-1.5 text-cobalt">{linkLabel}</Link>} />
      </div>
      <ul
        className={`shell no-scrollbar mt-8 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto sm:scroll-px-8 sm:gap-4 lg:mt-10 lg:grid lg:grid-cols-4 lg:gap-x-5 lg:gap-y-9 lg:overflow-visible ${composed ? "lg:grid-rows-2" : ""}`}
      >
        {products.map((p, i) => {
          const feature = composed && i === 0;
          return (
            <li
              key={p.id}
              className={`w-[68%] shrink-0 snap-start sm:w-[38%] lg:w-auto ${feature ? `lg:col-span-2 lg:row-span-2 lg:row-start-1 ${flip ? "lg:col-start-3" : "lg:col-start-1"}` : ""}`}
            >
              <ProductCard product={p} feature={feature} morph={morph} showCategory={false} />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
