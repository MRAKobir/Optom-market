"use client";

import Image from "next/image";
import Link from "next/link";
import { mediaUrl } from "@/lib/media";
import type { Usage } from "@/lib/admin/usage";
import { useAdmin } from "./AdminProvider";
import { StorageMeter } from "./StorageMeter";
import { IBox, ICheck, ICog, IGrid, IHome, IImage, IPlus, IVideo } from "./icons";
import { Badge, Card, PageHeader, cx } from "./ui";

const MONTHS = {
  uz: ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avg", "sen", "okt", "noy", "dek"],
  ru: ["янв.", "февр.", "мар.", "апр.", "мая", "июн.", "июл.", "авг.", "сент.", "окт.", "нояб.", "дек."],
};

/** "21-dek, 2026" / "21 дек. 2026 г." in Tashkent time, the same on server and browser. */
function shortDate(date: Date, locale: string) {
  const [y, m, d] = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent" }).format(date).split("-").map(Number);
  return locale === "ru" ? `${d} ${MONTHS.ru[m - 1]} ${y} г.` : `${d}-${MONTHS.uz[m - 1]}, ${y}`;
}

type Recent = {
  id: string;
  name_uz: string;
  name_ru: string;
  is_published: boolean;
  created_at: string;
  product_images: { thumb_path: string; sort_order: number }[];
};

export function Dashboard({
  stats,
  recent,
  checklist,
  usage,
}: {
  stats: Record<"products" | "published" | "drafts" | "categories" | "photos" | "videos", number>;
  recent: Recent[];
  checklist: Record<"contacts" | "hours" | "about" | "hero" | "products", boolean>;
  usage: Usage | null;
}) {
  const { t, locale } = useAdmin();
  const d = t.dashboard;
  const cards = [
    { label: d.products, value: stats.products, href: "/admin/products" },
    { label: d.published, value: stats.published, href: "/admin/products?status=published", tone: "text-emerald-700" },
    { label: d.drafts, value: stats.drafts, href: "/admin/products?status=draft", tone: "text-amber-700" },
    { label: d.categories, value: stats.categories, href: "/admin/categories" },
    { label: d.photos, value: stats.photos, href: "/admin/gallery" },
    { label: d.videos, value: stats.videos, href: "/admin/videos" },
  ];
  const quick = [
    { label: d.addProduct, href: "/admin/products/new", Icon: IPlus, primary: true },
    { label: d.manageProducts, href: "/admin/products", Icon: IBox },
    { label: d.uploadMedia, href: "/admin/gallery", Icon: IImage },
    { label: d.manageCategories, href: "/admin/categories", Icon: IGrid },
    { label: t.nav.homepage, href: "/admin/homepage", Icon: IHome },
    { label: d.manageVideos, href: "/admin/videos", Icon: IVideo },
    { label: d.editSite, href: "/admin/settings", Icon: ICog },
  ];
  const checks = [
    { label: d.checkContacts, done: checklist.contacts, href: "/admin/settings#contacts" },
    { label: d.checkHours, done: checklist.hours, href: "/admin/settings#contacts" },
    { label: d.checkAbout, done: checklist.about, href: "/admin/settings#about" },
    { label: d.checkHero, done: checklist.hero, href: "/admin/settings#homepage" },
    { label: d.checkProducts, done: checklist.products, href: "/admin/products" },
  ];
  // Month names are spelled out here: browsers such as Chrome ship no Uzbek
  // date data ("2026 M12 21"), which also made the page differ from the server.
  const fmt = { format: (date: Date) => shortDate(date, locale) };

  return (
    <>
      <PageHeader title={d.title} lead={d.lead} />
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((c) => (
          <li key={c.label}>
            <Link href={c.href} className="block rounded-3xl border border-line/70 bg-white p-5 transition-colors hover:border-graphite/40">
              <p className="text-[0.82rem] text-muted">{c.label}</p>
              <p className={cx("mt-2 font-display text-[2rem] leading-none font-light tracking-[-0.05em] tabular-nums", c.tone)}>{c.value}</p>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title={d.quick} className="lg:col-span-1">
          <ul className="grid gap-2">
            {quick.map(({ label, href, Icon, primary }) => (
              <li key={href}>
                <Link
                  href={href}
                  className={cx(
                    "flex h-12 items-center gap-3 rounded-2xl px-4 text-[0.93rem] font-medium transition-colors",
                    primary ? "bg-cobalt text-white hover:bg-cobalt-deep" : "bg-paper hover:bg-stone",
                  )}
                >
                  <Icon className="h-5 w-5" /> {label}
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card title={d.recent} className="lg:col-span-2">
          {recent.length ? (
            <ul className="divide-y divide-line">
              {recent.map((p) => {
                const img = [...p.product_images].sort((a, b) => a.sort_order - b.sort_order)[0];
                return (
                  <li key={p.id}>
                    <Link href={`/admin/products/${p.id}`} className="flex items-center gap-4 py-3 hover:opacity-80">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-stone">
                        {img && <Image src={mediaUrl(img.thumb_path)!} alt="" fill sizes="48px" className="object-cover" />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{(locale === "ru" ? p.name_ru || p.name_uz : p.name_uz || p.name_ru)}</p>
                        <p className="text-[0.8rem] text-muted">{fmt.format(new Date(p.created_at))}</p>
                      </div>
                      <Badge tone={p.is_published ? "green" : "amber"}>{p.is_published ? t.common.published : t.common.draft}</Badge>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-muted">{d.noRecent}</p>
          )}
        </Card>
      </div>

      <div id="storage" className="mt-6 scroll-mt-24">
        <StorageMeter usage={usage} />
      </div>

      <Card title={d.checklist} className="mt-6">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {checks.map((c) => (
            <li key={c.label}>
              <Link href={c.href} className="flex items-center gap-3 rounded-2xl bg-paper px-4 py-3 hover:bg-stone">
                <span className={cx("grid h-6 w-6 shrink-0 place-items-center rounded-full", c.done ? "bg-emerald-600 text-white" : "border-2 border-dashed border-stone-deep")}>
                  {c.done && <ICheck className="h-4 w-4" />}
                </span>
                <span className="text-[0.9rem]">{c.label}</span>
                <span className="ml-auto text-[0.75rem] text-muted">{c.done ? d.done : d.todo}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
