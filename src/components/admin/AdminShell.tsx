"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { StarMark } from "@/components/Logo";
import { logout, setAdminLanguage } from "@/lib/admin/actions/session";
import { adminLocales } from "@/lib/admin/i18n";
import { useAdmin } from "./AdminProvider";
import { IBox, IClose, ICog, IExternal, IGrid, IHome, IImage, ILogout, IMenu, IStar, ITag, IVideo } from "./icons";
import { cx } from "./ui";

export function AdminShell({ email, businessName, children }: { email: string; businessName: string; children: ReactNode }) {
  const { t, locale } = useAdmin();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  const nav = [
    { href: "/admin", label: t.nav.dashboard, Icon: IHome, exact: true },
    { href: "/admin/products", label: t.nav.products, Icon: IBox },
    { href: "/admin/categories", label: t.nav.categories, Icon: IGrid },
    { href: "/admin/homepage", label: t.nav.homepage, Icon: IStar },
    { href: "/admin/gallery", label: t.nav.gallery, Icon: IImage },
    { href: "/admin/videos", label: t.nav.videos, Icon: IVideo },
    { href: "/admin/promotions", label: t.nav.promotions, Icon: ITag },
    { href: "/admin/settings", label: t.nav.settings, Icon: ICog },
  ];

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <StarMark className="h-7 w-7 text-cobalt" />
        <div className="min-w-0 leading-tight">
          <p className="truncate font-display text-[0.98rem] font-medium tracking-[-0.03em]">{businessName}</p>
          <p className="text-[0.75rem] text-muted">{t.brand}</p>
        </div>
      </div>
      <nav aria-label={t.nav.menu} className="flex-1 overflow-y-auto px-3 py-2">
        <ul className="space-y-0.5">
          {nav.map(({ href, label, Icon, exact }) => {
            const active = exact ? pathname === href : pathname === href || pathname.startsWith(href + "/");
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cx(
                    "flex h-11 items-center gap-3 rounded-2xl px-3.5 text-[0.93rem] transition-colors",
                    active ? "bg-graphite text-white" : "text-graphite/80 hover:bg-stone/70 hover:text-graphite",
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="space-y-3 border-t border-line p-4">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex h-10 items-center gap-3 rounded-2xl px-3 text-[0.9rem] text-graphite/80 hover:bg-stone/70">
          <IExternal className="h-5 w-5" /> {t.nav.viewSite}
        </a>
        <div className="flex items-center justify-between gap-2 px-1">
          <div role="group" aria-label={t.nav.language} className="inline-flex rounded-full border border-line p-0.5 text-[0.78rem]">
            {adminLocales.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={l === locale}
                disabled={pending}
                onClick={() => start(async () => {
                  await setAdminLanguage(l);
                  router.refresh();
                })}
                className={cx("h-7 min-w-9 rounded-full px-2 font-medium uppercase", l === locale ? "bg-graphite text-white" : "text-muted")}
              >
                {l}
              </button>
            ))}
          </div>
          <form action={logout}>
            <button type="submit" className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-[0.88rem] text-graphite/80 hover:bg-stone/70 hover:text-red-700">
              <ILogout className="h-4.5 w-4.5" /> {t.nav.logout}
            </button>
          </form>
        </div>
        <p className="truncate px-1 text-[0.75rem] text-muted" title={email}>{email}</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-paper lg:pl-[264px]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r border-line bg-white lg:block">{sidebar}</aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-white/90 px-4 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2">
          <StarMark className="h-6 w-6 text-cobalt" />
          <span className="font-display text-[0.95rem] font-medium tracking-[-0.03em]">{t.brand}</span>
        </div>
        <button type="button" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="admin-drawer" className="inline-flex h-9 items-center gap-2 rounded-full border border-line px-3.5 text-[0.88rem]">
          <IMenu className="h-4 w-4" /> {t.nav.menu}
        </button>
      </header>

      <div className={cx("fixed inset-0 z-50 lg:hidden", open ? "visible" : "invisible")}>
        <div className={cx("absolute inset-0 bg-graphite/30 transition-opacity", open ? "opacity-100" : "opacity-0")} onClick={() => setOpen(false)} />
        <aside id="admin-drawer" className={cx("absolute inset-y-0 left-0 w-[86%] max-w-[300px] bg-white shadow-xl transition-transform duration-300", open ? "translate-x-0" : "-translate-x-full")}>
          <button type="button" onClick={() => setOpen(false)} aria-label={t.nav.close} className="absolute top-3.5 right-3 grid h-9 w-9 place-items-center rounded-full hover:bg-stone">
            <IClose className="h-5 w-5" />
          </button>
          {sidebar}
        </aside>
      </div>

      <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">{children}</main>
    </div>
  );
}
