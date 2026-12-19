"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { adminDicts, type AdminDict, type AdminLocale } from "@/lib/admin/i18n";

type Toast = { id: number; kind: "success" | "error"; text: string };
type ConfirmOptions = { title: string; text?: string; confirm?: string; danger?: boolean; body?: ReactNode };

type Ctx = {
  t: AdminDict;
  locale: AdminLocale;
  toast: (kind: Toast["kind"], text: string) => void;
  /** Resolves true when the user confirms. */
  confirm: (o: ConfirmOptions) => Promise<boolean>;
  /** Turns an action result's error code into a readable message. */
  errorText: (code: string) => string;
};

const AdminCtx = createContext<Ctx | null>(null);

export function AdminProvider({ locale, children }: { locale: AdminLocale; children: ReactNode }) {
  const t = adminDicts[locale];
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [dialog, setDialog] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null);
  const seq = useRef(0);

  const toast = useCallback((kind: Toast["kind"], text: string) => {
    const id = ++seq.current;
    setToasts((l) => [...l.slice(-3), { id, kind, text }]);
    setTimeout(() => setToasts((l) => l.filter((x) => x.id !== id)), kind === "error" ? 7000 : 3500);
  }, []);

  const confirm = useCallback((o: ConfirmOptions) => new Promise<boolean>((resolve) => setDialog({ ...o, resolve })), []);

  const errorText = useCallback(
    (code: string) => {
      if (code === "fileSize") return t.errors.fileSize(50);
      const msg = (t.errors as Record<string, unknown>)[code];
      return typeof msg === "string" ? msg : t.common.error;
    },
    [t],
  );

  const value = useMemo(() => ({ t, locale, toast, confirm, errorText }), [t, locale, toast, confirm, errorText]);
  const close = (v: boolean) => {
    dialog?.resolve(v);
    setDialog(null);
  };

  return (
    <AdminCtx.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex flex-col items-center gap-2 px-4 sm:right-6 sm:left-auto sm:items-end">
        {toasts.map((x) => (
          <div
            key={x.id}
            role={x.kind === "error" ? "alert" : "status"}
            className={`fade-in pointer-events-auto max-w-sm rounded-2xl px-4 py-3 text-[0.92rem] shadow-lg ${
              x.kind === "error" ? "bg-red-600 text-white" : "bg-graphite text-white"
            }`}
          >
            {x.text}
          </div>
        ))}
      </div>
      {dialog && <ConfirmDialog {...dialog} onClose={close} cancelLabel={t.common.cancel} confirmLabel={dialog.confirm ?? t.common.confirm} />}
    </AdminCtx.Provider>
  );
}

function ConfirmDialog({
  title,
  text,
  body,
  danger,
  onClose,
  cancelLabel,
  confirmLabel,
}: ConfirmOptions & { onClose: (v: boolean) => void; cancelLabel: string; confirmLabel: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[95] grid place-items-center bg-graphite/40 p-4 backdrop-blur-sm" onClick={() => onClose(false)}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="fade-in w-full max-w-md rounded-3xl bg-white p-6 shadow-xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="confirm-title" className="text-[1.2rem] font-semibold tracking-[-0.01em]">{title}</h2>
        {text && <p className="mt-2 leading-relaxed text-muted">{text}</p>}
        {body}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => onClose(false)} className="h-11 rounded-full border border-line px-5 font-medium hover:border-graphite">
            {cancelLabel}
          </button>
          <button
            ref={ref}
            type="button"
            onClick={() => onClose(true)}
            className={`h-11 rounded-full px-5 font-medium text-white ${danger ? "bg-red-600 hover:bg-red-700" : "bg-cobalt hover:bg-cobalt-deep"}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminCtx);
  if (!ctx) throw new Error("useAdmin must be used inside <AdminProvider>");
  return ctx;
}
