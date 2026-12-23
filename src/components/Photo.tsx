import Image from "next/image";

type Props = {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  /** "contain" shows the whole photo (product shots); "cover" fills the frame. */
  fit?: "cover" | "contain";
};

/** Image in a warm-stone well, so empty space never looks broken while loading.
 *  Aspect ratio is always preserved (object-fit), never stretched. */
export function Photo({ src, alt, sizes, className = "", imgClassName = "", priority, fit = "cover" }: Props) {
  return (
    <div className={`relative overflow-hidden ${/\bbg-/.test(className) ? "" : "bg-stone"} ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`${fit === "contain" ? "object-contain" : "object-cover"} ${imgClassName}`}
      />
    </div>
  );
}
