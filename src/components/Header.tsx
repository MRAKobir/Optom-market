"use client";

import { useEffect, useState } from "react";
import { categoryKeys } from "@/lib/i18n";
import { Close, Menu } from "./Icons";
import { LanguageSwitch } from "./LanguageSwitch";
import { Logo } from "./Logo";
import { useShop } from "./ShopProvider";

export function Header() {
  const { t, showCategory } = useShop();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-graphite focus:px-4 focus:py-2 focus:text-white"
      >
        {t.nav.skip}
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ${
          scrolled
            ? "border-b border-line/80 bg-paper/85 backdrop-blur-xl"
            : "border-b border-transparent bg-paper/0"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
          <a href="#top" aria-label="hammasi — home" className="shrink-0">
            <Logo />
          </a>

          <nav aria-label="Departments" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {categoryKeys.map((k) => (
                <li key={k}>
                  <button
                    type="button"
                    onClick={() => showCategory(k)}
                    className="group relative rounded-full px-3.5 py-2 text-[0.92rem] text-graphite/80 transition-colors hover:text-graphite"
                  >
                    {t.categories[k].name}
                    <span className="absolute inset-x-3.5 bottom-1 h-px origin-left scale-x-0 bg-cobalt transition-transform duration-500 ease-out-soft group-hover:scale-x-100" />
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:block"><LanguageSwitch /></div>
            <a
              href="#contact"
              className="hidden h-10 items-center rounded-full bg-cobalt px-5 text-[0.9rem] font-medium text-white transition-colors duration-300 hover:bg-cobalt-deep md:inline-flex"
            >
              {t.nav.contact}
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-[0.9rem] xl:hidden"
            >
              <Menu className="h-4 w-4" />
              {t.nav.menu}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / tablet menu */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={t.nav.menu}
        className={`fixed inset-0 z-[55] flex flex-col bg-paper transition-[opacity,visibility] duration-500 xl:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div className="flex h-[72px] items-center justify-between px-5 sm:px-8">
          <Logo />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-[0.9rem]"
          >
            <Close className="h-4 w-4" />
            {t.nav.close}
          </button>
        </div>
        <nav aria-label="Departments" className="flex-1 overflow-y-auto px-5 pt-6 sm:px-8">
          <ul className="border-t border-line">
            {categoryKeys.map((k, i) => (
              <li
                key={k}
                className="border-b border-line transition-[opacity,transform] duration-700 ease-out-soft"
                style={{
                  transitionDelay: open ? `${80 + i * 45}ms` : "0ms",
                  opacity: open ? 1 : 0,
                  transform: open ? "none" : "translateY(12px)",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    showCategory(k);
                  }}
                  className="flex w-full items-baseline justify-between py-4 text-left"
                >
                  <span className="font-display text-[1.65rem] font-light tracking-[-0.03em]">
                    {t.categories[k].name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-5 sm:px-8">
          <LanguageSwitch />
          <a
            href="#contact"
            onClick={() => setOpen(false)}
            className="inline-flex h-11 items-center rounded-full bg-cobalt px-6 font-medium text-white"
          >
            {t.nav.contact}
          </a>
        </div>
      </div>
    </>
  );
}
