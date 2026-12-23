"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Expand, Package, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { SafeImage } from "@/components/website/SafeImage";
import { cn } from "@/lib/utils/cn";

export interface ProductGalleryImage {
  url: string;
  alt?: string;
}

interface ProductImageGalleryProps {
  images: ProductGalleryImage[];
  productName: string;
}

export function ProductImageGallery({
  images,
  productName,
}: ProductImageGalleryProps) {
  const validImages = React.useMemo(
    () => (images || []).filter((img) => Boolean(img?.url?.trim())),
    [images]
  );

  const [currentIdx, setCurrentIdx] = React.useState(0);
  const [lightboxOpen, setLightboxOpen] = React.useState(false);

  const total = validImages.length;
  const safeIdx = total > 0 ? currentIdx % total : 0;
  const activeImage = total > 0 ? validImages[safeIdx] : null;

  const goPrev = React.useCallback(() => {
    if (total <= 1) return;
    setCurrentIdx((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goNext = React.useCallback(() => {
    if (total <= 1) return;
    setCurrentIdx((prev) => (prev + 1) % total);
  }, [total]);

  React.useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen, goPrev, goNext]);

  if (total === 0) {
    return (
      <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-neutral-100 text-neutral-400">
        <Package className="h-12 w-12" />
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3.5">
        {/* Main Slider Image */}
        <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-neutral-100 sm:aspect-square lg:aspect-[4/3]">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`Open full view of ${activeImage?.alt || productName}`}
            className="relative block h-full w-full cursor-zoom-in focus:outline-none"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeImage?.url}-${safeIdx}`}
                initial={{ opacity: 0.25, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.25 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full w-full"
              >
                <SafeImage
                  src={activeImage!.url}
                  alt={activeImage!.alt || `${productName} image ${safeIdx + 1}`}
                  fill
                  priority={safeIdx === 0}
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>
          </button>

          {/* Counter & Fullscreen hint */}
          <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2">
            {total > 1 && (
              <span className="rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                {safeIdx + 1} / {total}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label="View fullscreen"
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-neutral-800 shadow-sm backdrop-blur-sm transition hover:bg-white cursor-pointer"
          >
            <Expand className="h-4 w-4" />
          </button>

          {/* Prev / Next Arrows */}
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow-md backdrop-blur-sm transition hover:bg-white cursor-pointer sm:opacity-90 sm:group-hover:opacity-100"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next image"
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow-md backdrop-blur-sm transition hover:bg-white cursor-pointer sm:opacity-90 sm:group-hover:opacity-100"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {/* All Thumbnails (Scrollable if many) */}
        {total > 1 && (
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {validImages.map((img, idx) => {
              const active = idx === safeIdx;
              return (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  aria-label={`View image ${idx + 1} of ${total}`}
                  aria-current={active ? "true" : undefined}
                  className={cn(
                    "relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-neutral-100 transition cursor-pointer sm:h-22 sm:w-22",
                    active
                      ? "border-[var(--brand-primary)] ring-2 ring-[var(--brand-primary)]/25"
                      : "border-transparent opacity-75 hover:opacity-100 hover:border-neutral-300"
                  )}
                >
                  <SafeImage
                    src={img.url}
                    alt={img.alt || `${productName} thumbnail ${idx + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Full-Screen Lightbox Slider */}
      <AnimatePresence>
        {lightboxOpen && activeImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${productName} image gallery`}
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/92 p-4 backdrop-blur-sm sm:p-8"
            onClick={() => setLightboxOpen(false)}
          >
            {/* Header bar */}
            <div
              className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-4 sm:px-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-white min-w-0 pr-4">
                <p className="truncate text-sm font-semibold">{productName}</p>
                <p className="text-xs text-white/70">
                  {safeIdx + 1} / {total}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close gallery"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {total > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous image"
                className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/30 cursor-pointer sm:left-6"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            <motion.div
              key={`lb-${activeImage.url}-${safeIdx}`}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="relative flex max-h-[78vh] w-full max-w-5xl flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-[62vh] w-full sm:h-[72vh]">
                <SafeImage
                  src={activeImage.url}
                  alt={activeImage.alt || `${productName} image ${safeIdx + 1}`}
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

            {total > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next image"
                className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/30 cursor-pointer sm:right-6"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}

            {total > 1 && (
              <div
                className="absolute inset-x-0 bottom-4 flex justify-center gap-2 overflow-x-auto px-4"
                onClick={(e) => e.stopPropagation()}
              >
                {validImages.map((img, idx) => (
                  <button
                    key={`lb-thumb-${img.url}-${idx}`}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    aria-label={`Select image ${idx + 1}`}
                    className={cn(
                      "relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 transition cursor-pointer sm:h-14 sm:w-14",
                      idx === safeIdx
                        ? "border-white scale-105"
                        : "border-transparent opacity-60 hover:opacity-100"
                    )}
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
