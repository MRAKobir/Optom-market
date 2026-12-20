"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { reorderHome, setProductFlag } from "@/lib/admin/actions/products";
import { mediaUrl } from "@/lib/media";
import { useAdmin } from "./AdminProvider";
import { useLocName } from "./CategoryOptions";
import { IDown, IPlus, IUp } from "./icons";
import { Badge, Card, IconButton, Input, PageHeader, Spinner, cx } from "./ui";

type Cat = { id: string; name_uz: string; name_ru: string; parent_id: string | null; is_active: boolean };
type Row = {
  id: string;
  name_uz: string;
  name_ru: string;
  category_id: string | null;
  is_published: boolean;
  is_featured: boolean;
  is_new: boolean;
  show_on_home: boolean;
  home_order: number;
  created_at: string;
  product_images: { thumb_path: string }[];
};
type Flag = "is_featured" | "is_new" | "show_on_home";

const byOrder = (a: Row, b: Row) => a.home_order - b.home_order || b.created_at.localeCompare(a.created_at);

export function HomepageManager({ categories, products }: { categories: Cat[]; products: Row[] }) {
  const { t, toast, errorText } = useAdmin();
  const h = t.homepage;
  const router = useRouter();
  const name = useLocName();
  const [busy, setBusy] = useState<string | null>(null);
  const depts = categories.filter((c) => !c.parent_id);
  const deptOf = useMemo(() => {
    const m = new Map<string, string>();
    categories.forEach((c) => m.set(c.id, c.parent_id ?? c.id));
    return m;
  }, [categories]);

  async function run(key: string, fn: () => Promise<{ ok: boolean; error?: string }>, ok?: string) {
    setBusy(key);
    const r = await fn();
    setBusy(null);
    if (!r.ok) return toast("error", errorText(r.error ?? "unknown"));
    if (ok) toast("success", ok);
    router.refresh();
  }

  const toggle = (p: Row, flag: Flag, value: boolean) => run(p.id + flag, () => setProductFlag(p.id, flag, value), value ? h.added : h.removed);

  const move = (list: Row[], i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const ids = list.map((p) => p.id);
    [ids[i], ids[j]] = [ids[j], ids[i]];
    run(list[i].id + "move", () => reorderHome(ids));
  };

  const section = ({
    key,
    title,
    lead,
    list,
    pool,
    flag,
    limit,
    ordered,
    auto,
  }: {
    key: string;
    title: string;
    lead?: string;
    list: Row[];
    pool: Row[];
    flag: Flag;
    limit: number;
    ordered: boolean;
    auto?: Row[];
  }) => (
    <Card key={key} title={title} lead={lead} actions={<span className="text-[0.82rem] text-muted">{h.limit(limit)}</span>}>
      {list.length ? (
        <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line/70">
          {list.map((p, i) => (
            <li key={p.id} className={cx("flex items-center gap-3 p-2.5", i >= limit && "opacity-50")}>
              <span className="w-6 text-center text-[0.8rem] text-muted tabular-nums">{i + 1}</span>
              <Thumb p={p} />
              <Link href={`/admin/products/${p.id}`} className="min-w-0 flex-1 truncate text-[0.92rem] font-medium hover:underline">{name(p)}</Link>
              {!p.is_published && <Badge tone="amber">{t.common.draft}</Badge>}
              {ordered && (
                <>
                  <IconButton label={t.common.moveUp} disabled={i === 0 || !!busy} onClick={() => move(list, i, -1)}><IUp className="h-4 w-4" /></IconButton>
                  <IconButton label={t.common.moveDown} disabled={i === list.length - 1 || !!busy} onClick={() => move(list, i, 1)}><IDown className="h-4 w-4" /></IconButton>
                </>
              )}
              <button type="button" disabled={!!busy} onClick={() => toggle(p, flag, false)} className="h-9 rounded-full px-3 text-[0.82rem] text-muted hover:bg-red-50 hover:text-red-700 disabled:opacity-40">
                {busy === p.id + flag ? <Spinner className="h-4 w-4" /> : h.remove}
              </button>
            </li>
          ))}
        </ol>
      ) : auto?.length ? (
        <div className="rounded-2xl bg-paper p-3">
          <p className="mb-2 text-[0.82rem] text-muted">{h.auto}</p>
          <ul className="flex flex-wrap gap-2">
            {auto.map((p) => (
              <li key={p.id} className="flex items-center gap-2 rounded-full bg-white py-1 pr-3 pl-1 text-[0.85rem]"><Thumb p={p} small />{name(p)}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-[0.9rem] text-muted">{h.empty}</p>
      )}
      <Picker pool={pool.filter((p) => !p[flag])} onPick={(p) => toggle(p, flag, true)} disabled={!!busy} />
    </Card>
  );

  const published = products.filter((p) => p.is_published);
  return (
    <>
      <PageHeader title={h.title} lead={h.lead} />
      <div className="grid gap-6">
        {section({
          key: "new",
          title: h.newArrivals,
          lead: h.newLead,
          list: products.filter((p) => p.is_new),
          pool: products,
          flag: "is_new",
          limit: 8,
          ordered: false,
        })}

        <div>
          <h2 className="text-[1.15rem] font-semibold">{h.sections}</h2>
          <p className="mt-1 max-w-3xl text-[0.9rem] leading-relaxed text-muted">{h.sectionsLead}</p>
        </div>
        {depts.map((d) => {
          const inDept = products.filter((p) => p.category_id && deptOf.get(p.category_id) === d.id);
          return section({
            key: d.id,
            title: name(d) + (d.is_active ? "" : ` (${t.common.inactive})`),
            list: inDept.filter((p) => p.show_on_home).sort(byOrder),
            pool: inDept,
            flag: "show_on_home",
            limit: 5,
            ordered: true,
            auto: published.filter((p) => p.category_id && deptOf.get(p.category_id) === d.id).slice(0, 4),
          });
        })}

        {section({
          key: "featured",
          title: h.featured,
          lead: h.featuredLead,
          list: products.filter((p) => p.is_featured).sort(byOrder),
          pool: products,
          flag: "is_featured",
          limit: 8,
          ordered: true,
        })}

        <Card title={h.other}>
          <ul className="grid gap-2 sm:grid-cols-2">
            {[
              [h.otherHero, "/admin/settings#homepage"],
              [h.otherPromo, "/admin/promotions"],
              [h.otherPhotos, "/admin/gallery"],
              [h.otherVideos, "/admin/videos"],
            ].map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="block rounded-2xl bg-paper px-4 py-3 text-[0.9rem] hover:bg-stone">{label} →</Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

function Thumb({ p, small }: { p: Row; small?: boolean }) {
  const img = p.product_images[0];
  return (
    <div className={cx("relative shrink-0 overflow-hidden rounded-xl bg-stone", small ? "h-7 w-7 rounded-full" : "h-11 w-11")}>
      {img && <Image src={mediaUrl(img.thumb_path)!} alt="" fill sizes="44px" className="object-cover" />}
    </div>
  );
}

const norm = (s: string) => s.toLocaleLowerCase("ru").replace(/[ʻʼ‘’`´']/g, "'");

/** Search box that lists matching products with an "add" button. */
function Picker({ pool, onPick, disabled }: { pool: Row[]; onPick: (p: Row) => void; disabled: boolean }) {
  const { t } = useAdmin();
  const name = useLocName();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  if (!pool.length) return null;
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-3 inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[0.88rem] font-medium text-cobalt hover:bg-cobalt-mist">
        <IPlus className="h-4 w-4" /> {t.homepage.add}
      </button>
    );
  }
  const words = norm(q).split(/\s+/).filter(Boolean);
  const matches = pool.filter((p) => words.every((w) => norm(`${p.name_uz} ${p.name_ru}`).includes(w))).slice(0, 8);
  return (
    <div className="mt-3 rounded-2xl border border-line/70 p-3">
      <Input autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.homepage.find} aria-label={t.homepage.find} />
      <ul className="mt-2 divide-y divide-line">
        {matches.length ? (
          matches.map((p) => (
            <li key={p.id}>
              <button type="button" disabled={disabled} onClick={() => onPick(p)} className="flex w-full items-center gap-3 py-2 text-left hover:bg-paper disabled:opacity-50">
                <Thumb p={p} />
                <span className="min-w-0 flex-1 truncate text-[0.9rem]">{name(p)}</span>
                {!p.is_published && <Badge tone="amber">{t.common.draft}</Badge>}
                <IPlus className="h-4 w-4 text-cobalt" />
              </button>
            </li>
          ))
        ) : (
          <li className="py-2 text-[0.88rem] text-muted">{t.homepage.noMatches}</li>
        )}
      </ul>
      <button type="button" onClick={() => setOpen(false)} className="mt-2 text-[0.82rem] text-muted underline">{t.common.cancel}</button>
    </div>
  );
}
