import Image from "next/image";

type Props = {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
};

/** Image in a warm-stone well, so empty space never looks broken while loading. */
export function Photo({ src, alt, sizes, className = "", imgClassName = "", priority }: Props) {
  return (
    <div className={`relative overflow-hidden bg-stone ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${imgClassName}`}
      />
    </div>
  );
}
