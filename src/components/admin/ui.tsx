"use client";

import Link from "next/link";
import { useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

type BtnVariant = "primary" | "secondary" | "ghost" | "danger";
const btn: Record<BtnVariant, string> = {
  primary: "bg-cobalt text-white hover:bg-cobalt-deep disabled:bg-cobalt/50",
  secondary: "border border-line bg-white text-graphite hover:border-graphite disabled:opacity-50",
  ghost: "text-graphite hover:bg-stone/70 disabled:opacity-40",
  danger: "border border-red-200 bg-white text-red-700 hover:border-red-600 hover:bg-red-50 disabled:opacity-50",
};

export function Button({
  variant = "primary",
  size = "md",
  loading,
  children,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: "sm" | "md"; loading?: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={rest.disabled || loading}
      className={cx(
        "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-medium transition-colors disabled:cursor-not-allowed",
        size === "sm" ? "h-9 px-3.5 text-[0.85rem]" : "h-11 px-5 text-[0.92rem]",
        btn[variant],
        className,
      )}
    >
      {loading && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  );
}

export function ButtonLink({ href, variant = "primary", children, className }: { href: string; variant?: BtnVariant; children: ReactNode; className?: string }) {
  return (
    <Link href={href} className={cx("inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full px-5 text-[0.92rem] font-medium transition-colors", btn[variant], className)}>
      {children}
    </Link>
  );
}

export function Spinner({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cx("animate-spin", className)} aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Card({ children, className, title, lead, actions }: { children: ReactNode; className?: string; title?: string; lead?: string; actions?: ReactNode }) {
  return (
    <section className={cx("rounded-3xl border border-line/70 bg-white p-5 sm:p-7", className)}>
      {(title || actions) && (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-[1.08rem] font-semibold tracking-[-0.01em]">{title}</h2>}
            {lead && <p className="mt-1 max-w-2xl text-[0.9rem] leading-relaxed text-muted">{lead}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageHeader({ title, lead, actions, back }: { title: string; lead?: string; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {back && (
          <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-[0.88rem] text-muted hover:text-graphite">
            ← {back.label}
          </Link>
        )}
        <h1 className="font-display text-[1.7rem] leading-tight font-light tracking-[-0.04em] sm:text-[2.1rem]">{title}</h1>
        {lead && <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-muted">{lead}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Field({ label, hint, error, children, optional, id }: { label: string; hint?: string; error?: string; children: (id: string) => ReactNode; optional?: string; id?: string }) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <div>
      <label htmlFor={fid} className="mb-1.5 flex items-baseline gap-2 text-[0.88rem] font-medium">
        {label}
        {optional && <span className="text-[0.78rem] font-normal text-muted">({optional})</span>}
      </label>
      {children(fid)}
      {hint && !error && <p className="mt-1.5 text-[0.8rem] leading-snug text-muted">{hint}</p>}
      {error && <p className="mt-1.5 text-[0.8rem] text-red-600">{error}</p>}
    </div>
  );
}

const control =
  "w-full rounded-2xl border border-line bg-paper/60 px-4 text-[0.95rem] outline-none transition-colors placeholder:text-muted/70 focus:border-cobalt focus:bg-white";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cx(control, "h-11", props.className)} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={4} {...props} className={cx(control, "py-3 leading-relaxed", props.className)} />;
}

export function Select({ className, children, ...rest }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...rest} className={cx(control, "h-11 appearance-none bg-[length:12px] bg-[right_1rem_center] bg-no-repeat pr-10", className)} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath d='m1 1 5 5 5-5' fill='none' stroke='%23676c74' stroke-width='1.6'/%3E%3C/svg%3E\")" }}>
      {children}
    </select>
  );
}

export function Toggle({ checked, onChange, label, hint, disabled, ariaLabel }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; disabled?: boolean; ariaLabel?: string }) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label ? undefined : ariaLabel}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx("relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50", checked ? "bg-cobalt" : "bg-stone-deep")}
      >
        <span className={cx("absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform", checked && "translate-x-5")} />
      </button>
      {label && (
        <label htmlFor={id} className="cursor-pointer">
          <span className="block text-[0.92rem] font-medium">{label}</span>
          {hint && <span className="mt-0.5 block text-[0.8rem] leading-snug text-muted">{hint}</span>}
        </label>
      )}
    </div>
  );
}

export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "green" | "amber" | "blue" | "red"; children: ReactNode }) {
  const tones = {
    neutral: "bg-stone text-graphite/80",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-800",
    blue: "bg-cobalt-mist text-cobalt",
    red: "bg-red-50 text-red-700",
  };
  return <span className={cx("inline-flex items-center rounded-full px-2.5 py-0.5 text-[0.75rem] font-medium whitespace-nowrap", tones[tone])}>{children}</span>;
}

export function EmptyState({ title, lead, action }: { title: string; lead?: string; action?: ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-line bg-white/60 px-6 py-14 text-center">
      <p className="text-[1.05rem] font-semibold">{title}</p>
      {lead && <p className="mx-auto mt-1.5 max-w-md text-[0.92rem] text-muted">{lead}</p>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function IconButton({ label, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...rest}
      className={cx("grid h-9 w-9 shrink-0 place-items-center rounded-full text-graphite/80 transition-colors hover:bg-stone hover:text-graphite disabled:opacity-30", className)}
    >
      {children}
    </button>
  );
}

/** Two inputs side by side for Uzbek and Russian versions of one field. */
export function Bilingual({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 md:grid-cols-2">{children}</div>;
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)}>
      <div className="h-full rounded-full bg-cobalt transition-[width] duration-200" style={{ width: `${Math.round(value * 100)}%` }} />
    </div>
  );
}
