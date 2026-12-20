"use client";

import Link from "next/link";
import type { ProductWithImages } from "@/lib/types";
import { ArrowUpRight } from "./Icons";
import { ProductCard } from "./ProductCard";
import { SectionHeading } from "./SectionHeading";

// Tailwind needs literal class names.
const cols: Record<number, string> = { 1: "md:grid-cols-3", 2: "md:grid-cols-3", 3: "md:grid-cols-3", 4: "md:grid-cols-4", 5: "md:grid-cols-3 lg:grid-cols-5" };

/** A curated homepage row: a few products and a link to the full list.
 *  On phones it scrolls sideways so the homepage stays short. */
export function ProductSection({
  id,
  title,
  lead,
  products,
  href,
  linkLabel,
}: {
  id: string;
  title: string;
  lead?: string;
  products: ProductWithImages[];
  href: string;
  linkLabel: string;
}) {
  if (!products.length) return null;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mx-auto max-w-[1400px] px-5 pb-20 sm:px-8 sm:pb-28 lg:px-12 lg:pb-32">
      <SectionHeading
        id={`${id}-title`}
        title={title}
        lead={lead}
        aside={
          <Link
            href={href}
            className="group inline-flex h-11 w-fit shrink-0 items-center gap-2 rounded-full border border-graphite/20 px-5 text-[0.92rem] font-medium transition-colors hover:border-graphite"
          >
            {linkLabel}
            <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-out-soft group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        }
      />
      <ul
        className={`no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:gap-x-4 md:gap-y-10 md:overflow-visible md:px-0 lg:gap-x-5 ${cols[products.length] ?? cols[5]}`}
      >
        {products.map((p) => (
          <li key={p.id} className="w-[62%] shrink-0 snap-start sm:w-[42%] md:w-auto">
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
