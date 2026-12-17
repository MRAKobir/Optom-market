/**
 * Temporary mark: an eight-point star (girih motif from Uzbek tilework)
 * paired with a placeholder wordmark. Replace once the brand is final.
 */
export function StarMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path
        fill="currentColor"
        d="M16 1.5l3.9 5.1 6.4-.9-.9 6.4 5.1 3.9-5.1 3.9.9 6.4-6.4-.9L16 30.5l-3.9-5.1-6.4.9.9-6.4L1.5 16l5.1-3.9-.9-6.4 6.4.9z"
      />
      <circle cx="16" cy="16" r="4.2" fill="var(--color-paper)" />
    </svg>
  );
}

export function Logo({ className = "", inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <StarMark className={`h-7 w-7 ${inverted ? "text-white" : "text-cobalt"}`} />
      <span className="font-display text-[1.15rem] font-medium tracking-[-0.03em] lowercase">
        hammasi
      </span>
    </span>
  );
}
