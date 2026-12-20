"use client";

import type { Usage } from "@/lib/admin/usage";
import { useAdmin } from "./AdminProvider";
import { Card, cx } from "./ui";

export const WARN_AT = 80;
export const FULL_AT = 95;

export function formatBytes(n: number) {
  if (n < 1024 * 1024) return `${Math.max(0, Math.round(n / 1024))} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1048576).toFixed(n < 10 * 1048576 ? 1 : 0)} MB`;
  return `${(n / 1073741824).toFixed(2)} GB`;
}

function Bar({ label, used, limit, extra }: { label: string; used: number; limit: number; extra?: string }) {
  const { t } = useAdmin();
  const p = Math.min(100, Math.round((used / limit) * 100));
  const tone = p >= FULL_AT ? "bg-red-600" : p >= WARN_AT ? "bg-amber-500" : "bg-cobalt";
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-medium">{label}</p>
        <p className="text-[0.85rem] text-muted tabular-nums">
          {t.dashboard.used(formatBytes(used), formatBytes(limit), p)}
          {extra && ` · ${extra}`}
        </p>
      </div>
      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-stone" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={p}>
        <div className={cx("h-full rounded-full transition-[width] duration-500", tone)} style={{ width: `${Math.max(p, used > 0 ? 1 : 0)}%` }} />
      </div>
    </div>
  );
}

export function StorageMeter({ usage }: { usage: Usage | null }) {
  const { t } = useAdmin();
  const d = t.dashboard;
  if (!usage) {
    return (
      <Card title={d.storage}>
        <p className="text-muted">{d.storageNA}</p>
      </Card>
    );
  }
  const level = usage.percent >= FULL_AT ? "full" : usage.percent >= WARN_AT ? "warn" : "ok";
  return (
    <Card title={d.storage} lead={d.storageHelp}>
      <div className="grid gap-5">
        <Bar label={d.storageFiles} used={usage.bytes} limit={usage.storageLimit} extra={d.filesCount(usage.files)} />
        <Bar label={d.storageDb} used={usage.dbBytes} limit={usage.dbLimit} />
      </div>
      <p
        role={level === "ok" ? undefined : "alert"}
        className={cx(
          "mt-5 rounded-2xl px-4 py-3 text-[0.9rem] leading-relaxed",
          level === "full" ? "bg-red-50 text-red-800" : level === "warn" ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-800",
        )}
      >
        {level === "full" ? d.storageFull : level === "warn" ? d.storageWarn : d.storageOk}
      </p>
    </Card>
  );
}

/** Thin warning shown on every admin page once storage is getting full. */
export function StorageBanner({ percent }: { percent: number }) {
  const { t } = useAdmin();
  if (percent < WARN_AT) return null;
  return (
    <a
      href="/admin#storage"
      role="alert"
      className={cx(
        "mb-6 block rounded-2xl px-4 py-3 text-[0.9rem] font-medium",
        percent >= FULL_AT ? "bg-red-600 text-white" : "bg-amber-100 text-amber-900",
      )}
    >
      {t.dashboard.banner(Math.min(percent, 100))}
    </a>
  );
}
