"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Menu, Search, X } from "lucide-react";
import { SafeImage } from "@/components/website/SafeImage";
import { ProductSearch } from "@/components/website/ProductSearch";
import type { NavLinkItem, WebsiteSettingsDTO } from "@/types";
import { cn } from "@/lib/utils/cn";

interface HeaderProps {
  settings: WebsiteSettingsDTO;
  extraNavPages: NavLinkItem[];
}

export function Header({ settings, extraNavPages }: HeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const showServices = settings.features?.showServices ?? false;
  const showBlogs = settings.features?.showBlogs ?? false;

  // Combine configured header nav with any dynamic CMS pages marked showInNav (avoiding duplicates & hidden modules)
  const navLinks = React.useMemo(() => {
    const seen = new Set<string>();
    const combined: NavLinkItem[] = [];
    for (const item of [...settings.headerNav, ...extraNavPages]) {
      const normalized = item.href.toLowerCase();
      if (!showServices && (normalized === "/services" || normalized.startsWith("/services/"))) {
        continue;
      }
      if (!showBlogs && (normalized === "/blog" || normalized.startsWith("/blog/"))) {
        continue;
      }
      if (!seen.has(normalized)) {
        seen.add(normalized);
        combined.push(item);
      }
    }
    return combined;
  }, [settings.headerNav, extraNavPages, showServices, showBlogs]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-200",
        scrolled
          ? "border-b border-[var(--border-subtle)] bg-[var(--site-bg)]/92 backdrop-blur-md shadow-[0_1px_12px_rgba(0,0,0,0.03)]"
          : "border-b border-transparent bg-[var(--site-bg)]/80 backdrop-blur-sm"
      )}
    >
      <div className="mx-auto flex h-24 max-w-7xl items-center justify-between px-4 sm:h-28 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 shrink-0 py-1">
          {settings.logo ? (
            <div className="relative h-20 w-56 sm:h-24 sm:w-72">
              <SafeImage
                src={settings.logo}
                alt={settings.siteName}
                fill
                priority
                className="object-contain object-left"
              />
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-primary)] text-xs font-bold tracking-wider text-white">
                {settings.siteName.slice(0, 2).toUpperCase()}
              </span>
              <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-[var(--site-fg)]">
                {settings.siteName}
              </span>
            </div>
          )}
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                target={link.external ? "_blank" : undefined}
                rel={link.external ? "noopener noreferrer" : undefined}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap",
                  active
                    ? "text-[var(--brand-primary)] bg-[var(--brand-primary)]/8"
                    : "text-neutral-600 hover:text-neutral-950 hover:bg-neutral-900/5"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <ProductSearch className="w-56 xl:w-64" />
          {settings.headerCtaText && settings.headerCtaUrl && (
            <Link
              href={settings.headerCtaUrl}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-semibold text-white transition hover:opacity-90"
            >
              {settings.headerCtaText}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {/* Mobile / Tablet controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen((v) => !v);
              setMobileOpen(false);
            }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-800 cursor-pointer"
            aria-label="Search products"
            aria-expanded={mobileSearchOpen}
          >
            {mobileSearchOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Search className="h-5 w-5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen((v) => !v);
              setMobileSearchOpen(false);
            }}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-800 md:hidden cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Live Search Drawer */}
      <AnimatePresence>
        {mobileSearchOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-visible border-t border-[var(--border-subtle)] bg-white px-4 py-3 lg:hidden"
          >
            <ProductSearch
              autoFocus
              onNavigate={() => setMobileSearchOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-[var(--border-subtle)] bg-white md:hidden"
          >
            <nav className="flex flex-col space-y-1 px-4 py-4">
              {navLinks.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "rounded-xl px-4 py-2.5 text-sm font-medium",
                      active
                        ? "bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]"
                        : "text-neutral-700 hover:bg-neutral-50"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
              {settings.headerCtaText && settings.headerCtaUrl && (
                <Link
                  href={settings.headerCtaUrl}
                  className="mt-2 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--brand-primary)] px-4 text-sm font-semibold text-white"
                >
                  {settings.headerCtaText}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
