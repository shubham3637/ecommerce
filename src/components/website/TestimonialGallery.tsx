"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { SafeImage } from "@/components/website/SafeImage";

export interface ReviewImage {
  url: string;
  alt?: string;
}

interface TestimonialGalleryProps {
  images: ReviewImage[];
  customerName: string;
}

export function TestimonialGallery({
  images,
  customerName,
}: TestimonialGalleryProps) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);

  const validImages = React.useMemo(
    () => (images || []).filter((img) => Boolean(img?.url?.trim())),
    [images]
  );

  React.useEffect(() => {
    if (activeIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveIndex(null);
      } else if (e.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % validImages.length
        );
      } else if (e.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + validImages.length) % validImages.length
        );
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [activeIndex, validImages.length]);

  if (validImages.length === 0) return null;

  const visibleThumbs = validImages.slice(0, 3);
  const remaining = validImages.length - 3;
  const activeImage = activeIndex !== null ? validImages[activeIndex] : null;

  const gridClass =
    validImages.length === 1
      ? "grid grid-cols-1"
      : validImages.length === 2
        ? "grid grid-cols-2 gap-2.5"
        : "grid grid-cols-3 gap-2";

  return (
    <>
      <div className="mt-5">
        <div className={gridClass}>
          {visibleThumbs.map((img, idx) => {
            const showMoreBadge = idx === 2 && remaining > 0;
            const thumbSizeClass =
              validImages.length === 1
                ? "aspect-[4/3] w-full max-h-64"
                : validImages.length === 2
                  ? "aspect-square w-full"
                  : "aspect-square w-full";
            return (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View review photo ${idx + 1} from ${customerName}`}
                className={`group relative overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 transition hover:border-[var(--brand-primary)] hover:shadow-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/40 ${thumbSizeClass}`}
              >
                <SafeImage
                  src={img.url}
                  alt={img.alt || `${customerName} review photo ${idx + 1}`}
                  fill
                  className="object-cover transition duration-300 group-hover:scale-105"
                />
                {showMoreBadge && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-sm font-bold text-white backdrop-blur-[1px]">
                    +{remaining}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {validImages.length > 1 && (
          <button
            type="button"
            onClick={() => setActiveIndex(0)}
            className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 transition hover:text-[var(--brand-primary)] cursor-pointer"
          >
            <Images className="h-3.5 w-3.5" />
            View all {validImages.length} photos
          </button>
        )}
      </div>

      {/* Lightbox Gallery Modal */}
      <AnimatePresence>
        {activeIndex !== null && activeImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-label={`Review gallery for ${customerName}`}
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm sm:p-8"
            onClick={() => setActiveIndex(null)}
          >
            {/* Top Bar */}
            <div
              className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-4 sm:px-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-white">
                <p className="text-sm font-semibold">{customerName}</p>
                <p className="text-xs text-white/70">
                  {activeIndex + 1} / {validImages.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label="Close gallery"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Prev Button */}
            {validImages.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex(
                    (activeIndex - 1 + validImages.length) % validImages.length
                  );
                }}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/30 cursor-pointer sm:left-6"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            {/* Main Image */}
            <motion.div
              key={`${activeImage.url}-${activeIndex}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="relative flex max-h-[78vh] w-full max-w-4xl flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-[60vh] w-full sm:h-[70vh]">
                <SafeImage
                  src={activeImage.url}
                  alt={
                    activeImage.alt ||
                    `${customerName} review photo ${activeIndex + 1}`
                  }
                  fill
                  className="object-contain"
                />
              </div>
              {activeImage.alt && (
                <p className="mt-3 max-w-xl text-center text-sm text-white/85">
                  {activeImage.alt}
                </p>
              )}
            </motion.div>

            {/* Next Button */}
            {validImages.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex + 1) % validImages.length);
                }}
                aria-label="Next image"
                className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/30 cursor-pointer sm:right-6"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}

            {/* Thumbnail Strip */}
            {validImages.length > 1 && (
              <div
                className="absolute inset-x-0 bottom-4 flex justify-center gap-2 overflow-x-auto px-4"
                onClick={(e) => e.stopPropagation()}
              >
                {validImages.map((img, idx) => (
                  <button
                    key={`lb-${img.url}-${idx}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Select photo ${idx + 1}`}
                    className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition cursor-pointer ${
                      idx === activeIndex
                        ? "border-white scale-105"
                        : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <SafeImage
                      src={img.url}
                      alt={img.alt || `Thumbnail ${idx + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
