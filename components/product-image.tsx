import Image from "next/image";

type Props = {
  src: string | null;
  alt: string;
  className?: string;
  /** Tailwind aspect ratio wrapper, e.g. "aspect-[4/3]" */
  aspectClassName?: string;
};

export function ProductImage({ src, alt, className = "", aspectClassName = "aspect-[4/3]" }: Props) {
  if (!src) {
    return (
      <div
        className={`flex w-full items-center justify-center rounded-xl bg-gradient-to-br from-[var(--color-primary)]/15 to-[var(--color-accent)]/15 text-sm font-medium text-slate-500 ${aspectClassName} ${className}`}
      >
        Sin imagen
      </div>
    );
  }

  const isAbsolute = /^https?:\/\//i.test(src);

  return (
    <div className={`relative w-full overflow-hidden rounded-xl bg-slate-100 ${aspectClassName} ${className}`}>
      {isAbsolute ? (
        <Image src={src} alt={alt} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" unoptimized />
      ) : (
        <Image src={src} alt={alt} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
      )}
    </div>
  );
}
