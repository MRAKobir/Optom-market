import type { ReactNode } from "react";

export function SectionHeading({
  title,
  lead,
  aside,
  id,
  invert = false,
}: {
  title: string;
  lead?: string;
  aside?: ReactNode;
  id?: string;
  invert?: boolean;
}) {
  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-[44rem]">
        <h2
          id={id}
          className="font-display text-[clamp(1.9rem,4.2vw,3.6rem)] leading-[1.04] font-light tracking-[-0.05em] text-balance"
        >
          {title}
        </h2>
        {lead && (
          <p className={`mt-4 max-w-[36rem] text-[1.02rem] leading-relaxed sm:text-[1.1rem] ${invert ? "text-white/70" : "text-muted"}`}>
            {lead}
          </p>
        )}
      </div>
      {aside}
    </div>
  );
}
