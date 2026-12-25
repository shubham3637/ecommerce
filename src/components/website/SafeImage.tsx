import Image, { type ImageProps } from "next/image";

interface SafeImageProps extends Omit<ImageProps, "src"> {
  src: string;
}

/**
 * Wraps Next.js Image safely so local `/api/uploads/*` routes (dynamic handlers)
 * and external URLs both render reliably with optimization where supported.
 */
export function SafeImage({ src, alt, ...props }: SafeImageProps) {
  const isLocalApiUpload = src.startsWith("/api/uploads/");
  const lower = src.toLowerCase();
  const isUnoptimizable = lower.endsWith(".svg") || lower.endsWith(".ico");
  return (
    <Image
      src={src}
      alt={alt}
      unoptimized={isLocalApiUpload || isUnoptimizable || props.unoptimized}
      {...props}
    />
  );
}
