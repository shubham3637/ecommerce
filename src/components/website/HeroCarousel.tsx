"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { SafeImage } from "@/components/website/SafeImage";
import type { PublicBanner } from "@/services/public-data";

export function HeroCarousel({
  banners,
  showServices = true,
  showBlogs = true,
}: {
  banners: PublicBanner[];
  showServices?: boolean;
  showBlogs?: boolean;
}) {
  const [index, setIndex] = React.useState(0);

  const isUrlAllowed = (url: string) => {
    const low = (url || "").toLowerCase();
    if (!showServices && (low === "/services" || low.startsWith("/services/"))) return false;
    if (!showBlogs && (low === "/blog" || low.startsWith("/blog/"))) return false;
    return true;
  };

  React.useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0) return null;

  const current = banners[index % banners.length];

  return (
    <section className="relative overflow-hidden bg-[#111315] text-white">
      <div className="relative min-h-[520px] sm:min-h-[600px] lg:min-h-[640px] flex items-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={current._id}
            initial={{ opacity: 0.35, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            {/* Desktop image */}
            <SafeImage
              src={current.desktopImage}
              alt={current.heading}
              fill
              priority
              className={
                current.mobileImage
                  ? "hidden object-cover sm:block"
                  : "object-cover"
              }
            />
            {/* Mobile image override */}
            {current.mobileImage && (
              <SafeImage
                src={current.mobileImage}
                alt={current.heading}
                fill
                priority
                className="object-cover sm:hidden"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#0d0f11]/88 via-[#0d0f11]/58 to-[#0d0f11]/20" />
          </motion.div>
        </AnimatePresence>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={current._id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45 }}
              className="max-w-2xl"
            >
              {current.subheading && (
                <span className="inline-flex items-center rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-medium tracking-wider uppercase text-white backdrop-blur-sm">
                  {current.subheading}
                </span>
              )}
              <h1 className="mt-5 font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                {current.heading}
              </h1>
              {current.description && (
                <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-200 sm:text-lg">
                  {current.description}
                </p>
              )}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {current.ctaText && current.ctaUrl && isUrlAllowed(current.ctaUrl) && (
                  <Link
                    href={current.ctaUrl}
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-neutral-950 transition hover:bg-neutral-100"
                  >
                    {current.ctaText}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                {current.secondaryCtaText &&
                  current.secondaryCtaUrl &&
                  isUrlAllowed(current.secondaryCtaUrl) && (
                  <Link
                    href={current.secondaryCtaUrl}
                    className="inline-flex h-12 items-center rounded-xl border border-white/35 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                  >
                    {current.secondaryCtaText}
                  </Link>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {banners.length > 1 && (
          <div className="absolute bottom-6 left-0 right-0 z-10 mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2">
              {banners.map((b, i) => (
                <button
                  key={b._id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Go to banner ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === index ? "w-8 bg-white" : "w-3 bg-white/40 hover:bg-white/70"
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setIndex((prev) => (prev - 1 + banners.length) % banners.length)
                }
                aria-label="Previous banner"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-sm transition hover:bg-black/50 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((prev) => (prev + 1) % banners.length)}
                aria-label="Next banner"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white backdrop-blur-sm transition hover:bg-black/50 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
