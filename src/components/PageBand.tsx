import type { ReactNode } from "react";
import { Photo } from "./Photo";

/** The glaze-blue top of every inner page; the header sits over it. An
 *  optional photo dissolves into the blue from the right. */
export function PageBand({ children, photo }: { children: ReactNode; photo?: string | null }) {
  return (
    <div className="relative isolate overflow-hidden bg-glaze text-white">
      {photo && (
        <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 w-full opacity-45 md:w-[52%] md:opacity-100">
          <Photo src={photo} alt="" sizes="(min-width: 768px) 52vw, 100vw" priority className="h-full w-full bg-glaze" />
          <div className="absolute inset-0 bg-gradient-to-r from-glaze via-glaze/35 to-glaze/10" />
          {/* Keeps the header readable over a bright photo. */}
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-glaze/85 to-transparent" />
        </div>
      )}
      <div className="shell flex min-h-[260px] flex-col justify-end pt-28 pb-10 sm:min-h-[320px] sm:pb-12 lg:min-h-[360px] lg:pb-14">{children}</div>
    </div>
  );
}
