/** The shop's 3D eight-point star (girih motif from Uzbek tilework), used when no logo is uploaded. */
export function StarMark({ className = "" }: { className?: string }) {
  return (
    // Small, already optimised file, so it skips the image optimiser.
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/images/logo-mark.webp" alt="" width={192} height={192} className={`shrink-0 object-contain ${className}`} />
  );
}

export function Logo({
  name,
  logoUrl,
  className = "",
}: {
  name: string;
  logoUrl?: string | null;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {logoUrl ? (
        // Owner-uploaded logo of any aspect ratio: fixed height, natural width.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt="" className="h-8 w-auto max-w-[120px] object-contain" />
      ) : (
        <StarMark className="h-9 w-9 min-[360px]:h-10 min-[360px]:w-10" />
      )}
      <span className="font-brand text-[0.92rem] whitespace-nowrap font-medium min-[360px]:text-[1.02rem] tracking-[-0.03em]">{name}</span>
    </span>
  );
}
