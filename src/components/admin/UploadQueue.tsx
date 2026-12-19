"use client";

import { useAdmin } from "./AdminProvider";
import type { QueueItem } from "./useUploadQueue";
import { ProgressBar, Spinner, cx } from "./ui";

export function UploadQueue({ items, onClear }: { items: QueueItem[]; onClear: () => void }) {
  const { t } = useAdmin();
  if (!items.length) return null;
  const settled = items.every((i) => i.status === "done" || i.status === "error");
  return (
    <div className="mt-4 rounded-3xl border border-line/70 bg-paper/50 p-3">
      <ul className="grid gap-2 sm:grid-cols-2">
        {items.map((i) => (
          <li key={i.key} className={cx("flex items-center gap-3 rounded-2xl bg-white p-2.5", i.status === "error" && "ring-1 ring-red-200")}>
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-stone">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {i.preview && <img src={i.preview} alt="" className="h-full w-full object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.85rem] font-medium">{i.name}</p>
              {i.status === "error" ? (
                <p className="text-[0.78rem] text-red-600">{i.error}</p>
              ) : (
                <div className="mt-1.5 flex items-center gap-2">
                  <ProgressBar value={i.progress} />
                  <span className="w-20 shrink-0 text-right text-[0.75rem] text-muted tabular-nums">
                    {i.status === "processing" ? t.images.processing : i.status === "done" ? t.images.done : `${Math.round(i.progress * 100)}%`}
                  </span>
                </div>
              )}
            </div>
            {(i.status === "processing" || i.status === "uploading") && <Spinner className="h-4 w-4 text-cobalt" />}
          </li>
        ))}
      </ul>
      {settled && (
        <button type="button" onClick={onClear} className="mt-2 px-2 text-[0.8rem] text-muted underline underline-offset-2 hover:text-graphite">
          {t.images.clear}
        </button>
      )}
    </div>
  );
}
