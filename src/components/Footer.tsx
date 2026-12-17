"use client";

import { categoryKeys } from "@/lib/i18n";
import { LanguageSwitch } from "./LanguageSwitch";
import { StarMark } from "./Logo";
import { useShop } from "./ShopProvider";

export function Footer() {
  const { t, showCategory } = useShop();
  return (
    <footer className="overflow-hidden bg-graphite text-white">
      <div className="mx-auto max-w-[1400px] px-5 pt-20 sm:px-8 sm:pt-24 lg:px-12">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <StarMark className="h-10 w-10 text-cobalt-mist [--color-paper:var(--color-graphite)]" />
            <p className="mt-6 max-w-[22rem] font-display text-[1.5rem] leading-[1.2] font-light tracking-[-0.04em]">
              {t.footer.tagline}
            </p>
          </div>
          <nav aria-label={t.footer.departments} className="lg:col-span-3">
            <h2 className="text-[0.85rem] text-white/50">{t.footer.departments}</h2>
            <ul className="mt-4 space-y-2.5">
              {categoryKeys.map((k) => (
                <li key={k}>
                  <button type="button" onClick={() => showCategory(k)} className="text-white/85 transition-colors hover:text-white">
                    {t.categories[k].name}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="lg:col-span-2">
            <h2 className="text-[0.85rem] text-white/50">{t.footer.store}</h2>
            <ul className="mt-4 space-y-2.5 text-white/85">
              <li><a href="#store" className="transition-colors hover:text-white">{t.footer.visit}</a></li>
              <li><a href="#products" className="transition-colors hover:text-white">{t.products.title}</a></li>
              <li><a href="#contact" className="transition-colors hover:text-white">{t.footer.contact}</a></li>
            </ul>
          </div>
          <div className="lg:col-span-2">
            <h2 className="text-[0.85rem] text-white/50">{t.footer.contact}</h2>
            <ul className="mt-4 space-y-2.5 text-white/85">
              <li>{t.contact.telegramValue}</li>
              <li className="tabular-nums">{t.contact.phoneValue}</li>
              <li>{t.contact.locationValue}</li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-5 border-t border-white/15 py-6 text-[0.82rem] text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 · {t.footer.rights}</p>
          <div className="flex items-center gap-5">
            <LanguageSwitch className="border-white/20 [&_button[aria-pressed=false]]:text-white/60 [&_button[aria-pressed=true]]:bg-white [&_button[aria-pressed=true]]:text-graphite" />
            <a href="#top" className="transition-colors hover:text-white">{t.footer.top}</a>
          </div>
        </div>
      </div>
      <p
        aria-hidden="true"
        className="-mb-[0.18em] select-none px-3 text-center font-display whitespace-nowrap text-[16.5vw] leading-[0.8] font-light tracking-[-0.07em] text-white/[0.06] lowercase"
      >
        hammasi
      </p>
    </footer>
  );
}
