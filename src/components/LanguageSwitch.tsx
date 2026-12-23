"use client";

import { locales } from "@/lib/i18n";
import { useShop } from "./ShopProvider";

export function LanguageSwitch({ className = "", invert = false }: { className?: string; invert?: boolean }) {
  const { locale, setLocale, t } = useShop();
  return (
    <div
      role="group"
      aria-label={t.nav.language}
      className={`inline-flex items-center rounded-full border p-0.5 text-[0.8rem] transition-colors duration-500 ${invert ? "border-white/25" : "border-line"} ${className}`}
    >
      {locales.map((l) => {
        const active = l === locale;
        return (
          <button
            key={l}
            type="button"
            onClick={() => setLocale(l)}
            aria-pressed={active}
            className={`h-8 min-w-10 rounded-full px-2.5 font-medium uppercase tracking-wide transition-colors duration-300 ${
              active
                ? invert ? "bg-white text-graphite" : "bg-graphite text-white"
                : invert ? "text-white/75 hover:text-white" : "text-muted hover:text-graphite"
            }`}
          >
            {l}
          </button>
        );
      })}
    </div>
  );
}
