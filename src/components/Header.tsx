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
  // Every page opens on a glaze-blue band except single products (their id is a UUID).
  const solid = scrolled || /^\/products\/[0-9a-f-]{36}$/i.test(pathname);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-graphite focus:px-4 focus:py-2 focus:text-white"
      >
        {t.nav.skip}
      </a>
      <header
        style={{ viewTransitionName: "site-header" }}
        className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,color] duration-500 ${
          solid ? "border-line bg-paper/92 text-graphite backdrop-blur-xl" : "border-transparent bg-glaze text-white"
        }`}
      >
        <div className="shell flex h-[72px] items-center justify-between gap-3 sm:gap-6">
          <Link href="/" aria-label={`${name} — ${t.nav.home}`} className="shrink-0">
            <Logo name={name} logoUrl={logo} inverted={!solid} className={solid ? "" : "[--color-paper:var(--color-glaze)]"} />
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
                      className={`group relative block rounded-full px-3.5 py-2 text-[0.92rem] transition-opacity hover:opacity-100 ${
                        active ? "opacity-100" : "opacity-80"
                      }`}
                    >
                      {p.label}
                      <span
                        className={`absolute inset-x-3.5 bottom-1 h-px origin-left bg-gilt transition-transform duration-500 ease-out-soft group-hover:scale-x-100 ${
                          active ? "scale-x-100" : "scale-x-0"
                        }`}
                      />
                    </Link>
                    {menu && (
                      <div className="invisible absolute top-full left-1/2 w-[min(640px,80vw)] -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition-all duration-300 ease-out-soft group-focus-within/menu:visible group-focus-within/menu:translate-y-0 group-focus-within/menu:opacity-100 group-hover/menu:visible group-hover/menu:translate-y-0 group-hover/menu:opacity-100">
                        <div className="rounded-xl bg-white p-3 text-graphite shadow-[0_30px_70px_-30px_rgba(8,18,54,0.55)]">
                          <ul className="grid grid-cols-2 gap-1">
                            {categories.map((c) => (
                              <li key={c.id}>
                                <Link href={`/products/${c.slug}`} className="block rounded-lg px-4 py-3 text-[0.92rem] transition-colors hover:bg-paper">
                                  {loc(c, "name", locale)}
                                </Link>
                              </li>
                            ))}
                          </ul>
                          <Link href="/products" className="mt-2 flex items-center justify-between rounded-lg bg-cobalt-mist px-4 py-3 text-[0.9rem] font-medium text-cobalt">
                            {t.products.viewAll}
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
              <LanguageSwitch invert={!solid} />
            </div>
            <Link
              href="/contact"
              className={`btn hidden! h-10 px-5 text-[0.9rem] md:inline-flex! ${solid ? "btn-cobalt" : "btn-gilt"}`}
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
              className="inline-flex h-10 items-center gap-2 rounded-full border border-current/25 px-4 text-[0.9rem] lg:hidden"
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
        className={`fixed inset-0 z-[55] flex flex-col bg-glaze text-white transition-[opacity,visibility] duration-500 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div className="flex h-[72px] items-center justify-between px-5 sm:px-8">
          <Logo name={name} logoUrl={logo} inverted className="[--color-paper:var(--color-glaze)]" />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-white/25 px-4 text-[0.9rem]"
          >
            <Close className="h-4 w-4" />
            {t.nav.close}
          </button>
        </div>
        <nav aria-label={t.nav.main} className="flex-1 overflow-y-auto px-5 pb-8 sm:px-8 sm:pt-4">
          <ul className="border-t border-white/15">
            {[{ href: "/", label: t.nav.home }, ...pages].map((p, i) => (
              <li
                key={p.href}
                className="border-b border-white/15 transition-[opacity,transform] duration-700 ease-out-soft"
                style={{
                  transitionDelay: open ? `${80 + i * 45}ms` : "0ms",
                  opacity: open ? 1 : 0,
                  transform: open ? "none" : "translateY(12px)",
                }}
              >
                <Link href={p.href} onClick={() => setOpen(false)} className="block py-2.5 sm:py-4">
                  <span className="font-display text-[1.4rem] sm:text-[1.75rem] tracking-[-0.02em]">{p.label}</span>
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
                    className="inline-flex h-10 items-center rounded-full bg-white/10 px-4 text-[0.9rem]"
                  >
                    {loc(c, "name", locale)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </nav>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 px-5 py-5 sm:px-8">
          <LanguageSwitch invert />
          <Link
            href="/contact"
            onClick={() => setOpen(false)}
            className="btn btn-gilt"
          >
            {t.nav.contactCta}
          </Link>
        </div>
      </div>
    </>
  );
}
