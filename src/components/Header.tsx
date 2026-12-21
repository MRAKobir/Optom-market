"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { mediaUrl } from "@/lib/media";
import { departments, loc } from "@/lib/types";
import { Close, Menu } from "./Icons";
import { LanguageSwitch } from "./LanguageSwitch";
import { Logo } from "./Logo";
import { useShop } from "./ShopProvider";

export function usePages() {
  const { t } = useShop();
  return [
    { href: "/products", label: t.nav.catalog },
    { href: "/promotions", label: t.nav.promotions },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/about", label: t.nav.about },
    { href: "/contact", label: t.nav.contact },
  ];
}

export function Header() {
  const { t, settings, categories: allCategories, locale } = useShop();
  const categories = departments(allCategories);
  const pages = usePages();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);

  // Close the menu whenever the route changes.
  if (open && openedAt !== pathname) {
    setOpen(false);
    setOpenedAt(pathname);
  }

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

  const name = settings.business_name || "Optom Market";
  const logo = mediaUrl(settings.logo_path);
  const solid = scrolled || pathname !== "/";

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
          solid ? "border-b border-line/80 bg-paper/85 backdrop-blur-xl" : "border-b border-transparent bg-paper/0"
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
          <Link href="/" aria-label={`${name} — ${t.nav.home}`} className="shrink-0">
            <Logo name={name} logoUrl={logo} />
          </Link>

          <nav aria-label={t.nav.main} className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {pages.map((p) => {
                const active = pathname === p.href || pathname.startsWith(p.href + "/");
                const menu = p.href === "/products" && categories.length > 0;
                return (
                  <li key={p.href} className={menu ? "group/menu relative" : undefined}>
                    <Link
                      href={p.href}
                      aria-current={active ? "page" : undefined}
                      className={`group relative block rounded-full px-3.5 py-2 text-[0.92rem] transition-colors hover:text-graphite ${
                        active ? "text-graphite" : "text-graphite/75"
                      }`}
                    >
                      {p.label}
                      <span
                        className={`absolute inset-x-3.5 bottom-1 h-px origin-left bg-cobalt transition-transform duration-500 ease-out-soft group-hover:scale-x-100 ${
                          active ? "scale-x-100" : "scale-x-0"
                        }`}
                      />
                    </Link>
                    {menu && (
                      <div className="invisible absolute top-full left-1/2 w-[min(640px,80vw)] -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition-all duration-300 ease-out-soft group-focus-within/menu:visible group-focus-within/menu:translate-y-0 group-focus-within/menu:opacity-100 group-hover/menu:visible group-hover/menu:translate-y-0 group-hover/menu:opacity-100">
                        <div className="rounded-[20px] border border-line/80 bg-white p-3 shadow-[0_24px_60px_-24px_rgba(20,24,31,0.25)]">
                          <ul className="grid grid-cols-2 gap-1">
                            {categories.map((c) => (
                              <li key={c.id}>
                                <Link href={`/products/${c.slug}`} className="block rounded-[12px] px-4 py-3 text-[0.92rem] transition-colors hover:bg-paper">
                                  {loc(c, "name", locale)}
                                </Link>
                              </li>
                            ))}
                          </ul>
                          <Link href="/products" className="mt-2 flex items-center justify-between rounded-[12px] bg-cobalt-mist px-4 py-3 text-[0.9rem] font-medium text-cobalt">
                            {t.catalog.allDepartments} <span aria-hidden="true">→</span>
                          </Link>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden sm:block">
              <LanguageSwitch />
            </div>
            <Link
              href="/contact"
              className="hidden h-10 items-center rounded-full bg-cobalt px-5 text-[0.9rem] font-medium text-white transition-colors duration-300 hover:bg-cobalt-deep md:inline-flex"
            >
              {t.nav.contactCta}
            </Link>
            <button
              type="button"
              onClick={() => {
                setOpen(true);
                setOpenedAt(pathname);
              }}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-[0.9rem] lg:hidden"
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
        className={`fixed inset-0 z-[55] flex flex-col bg-paper transition-[opacity,visibility] duration-500 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div className="flex h-[72px] items-center justify-between px-5 sm:px-8">
          <Logo name={name} logoUrl={logo} />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-[0.9rem]"
          >
            <Close className="h-4 w-4" />
            {t.nav.close}
          </button>
        </div>
        <nav aria-label={t.nav.main} className="flex-1 overflow-y-auto px-5 pt-4 pb-8 sm:px-8">
          <ul className="border-t border-line">
            {[{ href: "/", label: t.nav.home }, ...pages].map((p, i) => (
              <li
                key={p.href}
                className="border-b border-line transition-[opacity,transform] duration-700 ease-out-soft"
                style={{
                  transitionDelay: open ? `${80 + i * 45}ms` : "0ms",
                  opacity: open ? 1 : 0,
                  transform: open ? "none" : "translateY(12px)",
                }}
              >
                <Link href={p.href} onClick={() => setOpen(false)} className="block py-4">
                  <span className="font-display text-[1.45rem] font-light tracking-[-0.03em]">{p.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          {categories.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/products/${c.slug}`}
                    onClick={() => setOpen(false)}
                    className="inline-flex h-10 items-center rounded-full bg-white px-4 text-[0.9rem]"
                  >
                    {loc(c, "name", locale)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-5 py-5 sm:px-8">
          <LanguageSwitch />
          <Link
            href="/contact"
            onClick={() => setOpen(false)}
            className="inline-flex h-11 items-center rounded-full bg-cobalt px-6 font-medium text-white"
          >
            {t.nav.contactCta}
          </Link>
        </div>
      </div>
    </>
  );
}
