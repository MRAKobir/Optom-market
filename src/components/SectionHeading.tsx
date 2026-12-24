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
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2 sm:gap-y-4">
      <div className="max-w-[46rem]">
        <h2 id={id} className="h-section">{title}</h2>
        {lead && <p className={`mt-4 max-w-[36rem] text-[1.05rem] leading-relaxed ${invert ? "text-white/70" : "text-muted"}`}>{lead}</p>}
      </div>
      {aside}
    </div>
  );
}
