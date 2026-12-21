"use client";

import Link from "next/link";
import { mediaUrl } from "@/lib/media";
import { departments, loc } from "@/lib/types";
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
    <footer className="overflow-hidden bg-graphite text-white">
      <div className="mx-auto max-w-[1400px] px-5 pt-20 sm:px-8 sm:pt-24 lg:px-12">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo name={name} logoUrl={mediaUrl(settings.logo_path)} inverted className="[--color-paper:var(--color-graphite)]" />
            <p className="mt-6 max-w-[22rem] font-display text-[1.25rem] leading-[1.25] font-light tracking-[-0.04em]">{t.footer.tagline}</p>
          </div>
          {categories.length > 0 && (
            <nav aria-label={t.footer.sections} className="lg:col-span-3">
              <h2 className="text-[0.85rem] text-white/50">{t.footer.sections}</h2>
              <ul className="mt-4 space-y-2.5">
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link href={`/products/${c.slug}`} className="text-white/85 transition-colors hover:text-white">
                      {loc(c, "name", locale)}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <nav aria-label={t.footer.pages} className="lg:col-span-2">
            <h2 className="text-[0.85rem] text-white/50">{t.footer.pages}</h2>
            <ul className="mt-4 space-y-2.5">
              {pages.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="text-white/85 transition-colors hover:text-white">{p.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          {rows.length > 0 && (
            <div className="lg:col-span-3">
              <h2 className="text-[0.85rem] text-white/50">{t.footer.contact}</h2>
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

        <div className="mt-16 flex flex-col gap-5 border-t border-white/15 py-6 text-[0.82rem] text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {name}. {t.footer.rights}</p>
          <div className="flex items-center gap-5">
            <LanguageSwitch className="border-white/20 [&_button[aria-pressed=false]]:text-white/60 [&_button[aria-pressed=true]]:bg-white [&_button[aria-pressed=true]]:text-graphite" />
            <a href="#main" className="transition-colors hover:text-white">{t.footer.top}</a>
          </div>
        </div>
      </div>
      <p aria-hidden="true" className="-mb-[0.18em] select-none px-3 text-center font-display whitespace-nowrap text-[13vw] leading-[0.8] font-light tracking-[-0.07em] text-white/[0.06]">
        {name}
      </p>
    </footer>
  );
}
