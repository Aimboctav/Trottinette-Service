/** Image responsive générée par vite-imagetools : sources WebP avec
    fallback JPEG, width/height posés pour éviter tout layout shift. */

export interface PictureData {
  sources: Record<string, string>;
  img: { src: string; w: number; h: number };
}

export interface PictureProps {
  picture: PictureData;
  alt: string;
  /** Attribut sizes des sources responsives, ex. "(min-width: 768px) 50vw, 100vw". */
  sizes?: string;
  /** Classes appliquées à l'élément img. */
  className?: string;
  /** Classes appliquées à l'élément picture (utile en position absolue). */
  pictureClassName?: string;
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "auto";
}

export function Picture({
  picture,
  alt,
  sizes,
  className,
  pictureClassName,
  loading = "lazy",
  fetchPriority,
}: PictureProps) {
  return (
    <picture className={pictureClassName}>
      {Object.entries(picture.sources).map(([format, srcSet]) => (
        <source key={format} type={`image/${format}`} srcSet={srcSet} sizes={sizes} />
      ))}
      <img
        src={picture.img.src}
        width={picture.img.w}
        height={picture.img.h}
        alt={alt}
        sizes={sizes}
        loading={loading}
        decoding={loading === "eager" ? "sync" : "async"}
        className={className}
        // React 18 ne connaît pas encore la prop camelCase fetchPriority :
        // on pose l'attribut HTML brut.
        {...(fetchPriority ? { fetchpriority: fetchPriority } : {})}
      />
    </picture>
  );
}
