"use client";

import { useEffect, type ReactNode } from "react";
import { useAdmin } from "./AdminProvider";
import { IClose } from "./icons";

/** Slide-over panel for create/edit forms. */
export function Panel({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer: ReactNode }) {
  const { t } = useAdmin();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[80] flex justify-end">
      <div className="absolute inset-0 bg-graphite/35 backdrop-blur-[2px]" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={title} className="fade-in relative flex h-full w-full max-w-[720px] flex-col bg-paper shadow-2xl">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line bg-white px-5 sm:px-7">
          <h2 className="text-[1.1rem] font-semibold tracking-[-0.01em]">{title}</h2>
          <button type="button" onClick={onClose} aria-label={t.nav.close} className="grid h-9 w-9 place-items-center rounded-full hover:bg-stone">
            <IClose className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">{children}</div>
        <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-line bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-7">{footer}</div>
      </div>
    </div>
  );
}
