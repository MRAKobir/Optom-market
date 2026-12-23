/** Eight-point star (girih motif from Uzbek tilework), used when no logo is uploaded. */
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

export function Logo({
  name,
  logoUrl,
  className = "",
  inverted = false,
}: {
  name: string;
  logoUrl?: string | null;
  className?: string;
  inverted?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {logoUrl ? (
        // Owner-uploaded logo of any aspect ratio: fixed height, natural width.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt="" className="h-8 w-auto max-w-[120px] object-contain" />
      ) : (
        <StarMark className={`h-7 w-7 ${inverted ? "text-white" : "text-cobalt"}`} />
      )}
      <span className="font-brand text-[0.92rem] whitespace-nowrap font-medium min-[360px]:text-[1.02rem] tracking-[-0.03em]">{name}</span>
    </span>
  );
}
