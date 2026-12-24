"use client";

import Link from "next/link";
import { mediaUrl } from "@/lib/media";
import { departments, loc } from "@/lib/types";
import { Girih } from "./Girih";
import { usePages } from "./Header";
import { LanguageSwitch } from "./LanguageSwitch";
import { Logo } from "./Logo";
import { useContacts, useShop } from "./ShopProvider";

export function Footer() {
  const { t, settings, categories: allCategories, locale } = useShop();
  const categories = departments(allCategories);
  const pages = usePages();
  const { rows } = useContacts();
  const name = settings.business_name || "Optom Market";

  return (
    <footer className="bg-glaze text-white">
      {/* A tilework frieze, one star high, closes the page. */}
      <Girih className="block h-16 w-full border-b border-gilt/40 bg-glaze-deep text-gilt/55" />
      <div className="shell pt-10 sm:pt-20">
        <div className="grid gap-8 sm:grid-cols-2 sm:gap-12 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <Logo name={name} logoUrl={mediaUrl(settings.logo_path)} inverted className="[--color-paper:var(--color-glaze)]" />
            <p className="mt-6 max-w-[22rem] font-display text-[1.5rem] leading-[1.2] tracking-[-0.018em]">{t.footer.tagline}</p>
          </div>
          {categories.length > 0 && (
            <nav aria-label={t.footer.sections} className="lg:col-span-4">
              <h2 className="text-[0.85rem] text-white/60">{t.footer.sections}</h2>
              <ul className="mt-3 columns-2 gap-x-5 text-[0.9rem] sm:columns-1 sm:text-[1rem] lg:columns-2 lg:gap-x-8 [&>li]:break-inside-avoid">
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link href={`/products/${c.slug}`} className="inline-block py-1.5 text-white/85 transition-colors hover:text-white">
                      {loc(c, "name", locale)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <nav aria-label={t.footer.pages} className="lg:col-span-2">
            <h2 className="text-[0.85rem] text-white/60">{t.footer.pages}</h2>
            <ul className="mt-3 columns-2 gap-x-5 text-[0.9rem] sm:columns-1 sm:text-[1rem]">
              {pages.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="inline-block py-1.5 text-white/85 transition-colors hover:text-white">{p.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          {rows.length > 0 && (
            <div className="lg:col-span-3">
              <h2 className="text-[0.85rem] text-white/60">{t.footer.contact}</h2>
              <ul className="mt-4 space-y-2.5 text-white/85">
                {rows.map((r) => (
                  <li key={r.key} className="break-words">
                    {r.href ? (
                      <a href={r.href} target={r.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="transition-colors hover:text-white">
                        {r.value}
                      </a>
                    ) : (
                      r.value
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-col gap-5 border-t border-white/15 py-6 text-[0.82rem] text-white/60 sm:mt-16 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {name}. {t.footer.rights}</p>
          <div className="flex items-center gap-5">
            <LanguageSwitch invert />
            <a href="#main" className="transition-colors hover:text-white">{t.footer.top}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
