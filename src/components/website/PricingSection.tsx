"use client";

import * as React from "react";
import {
  Calculator,
  CheckCircle2,
  Layers,
  Palette,
  Ruler,
  Sparkles,
} from "lucide-react";
import { motion } from "motion/react";
import { WhatsAppButton } from "@/components/website/WhatsAppButton";
import { formatCurrency } from "@/lib/utils/format";
import { buildWhatsAppUrl } from "@/lib/utils/whatsapp";
import { cn } from "@/lib/utils/cn";
import type { PricingTier } from "@/types";

interface PricingSectionProps {
  heading?: string;
  subheading?: string;
  materialLabel?: string;
  noteTitle?: string;
  noteDescription?: string;
  whatsappButtonLabel?: string;
  showEstimator?: boolean;
  currency?: string;
  tiers: PricingTier[];
  siteName: string;
  whatsappEnabled: boolean;
  whatsappPhone: string;
}

export function PricingSection({
  heading,
  subheading,
  materialLabel,
  noteTitle,
  noteDescription,
  whatsappButtonLabel = "Get Quote on WhatsApp",
  showEstimator = true,
  currency = "INR",
  tiers,
  siteName,
  whatsappEnabled,
  whatsappPhone,
}: PricingSectionProps) {
  const defaultIdx = React.useMemo(() => {
    const popular = tiers.findIndex((t) => t.popular);
    return popular >= 0 ? popular : 0;
  }, [tiers]);

  const [selectedIdx, setSelectedIdx] = React.useState(defaultIdx);
  const [widthFt, setWidthFt] = React.useState("4");
  const [heightFt, setHeightFt] = React.useState("3");
  const [includeColor, setIncludeColor] = React.useState(false);

  const safeIdx = tiers[selectedIdx] ? selectedIdx : 0;
  const activeTier = tiers[safeIdx];

  const parsedW = Math.max(0, Number.parseFloat(widthFt) || 0);
  const parsedH = Math.max(0, Number.parseFloat(heightFt) || 0);
  const areaSqFt = Math.round(parsedW * parsedH * 100) / 100;
  const estimatedRawTotal = Math.round(areaSqFt * (activeTier?.price || 0));

  const buildTierMessage = (tier: PricingTier) => {
    const unit = tier.unit || "sq. ft.";
    const lines = [
      `Hello ${siteName}, I am interested in customizing *${materialLabel || "CNC Cutting"}*.`,
      `Thickness: *${tier.label}* (${formatCurrency(tier.price, currency)} / ${unit})`,
      `Finish: Raw (Custom color available — charges extra)`,
      `Please share design options and customization details.`,
    ];
    return whatsappEnabled
      ? buildWhatsAppUrl(whatsappPhone, lines.join("\n"))
      : null;
  };

  const estimatorMessage = React.useMemo(() => {
    if (!activeTier || !whatsappEnabled) return null;
    const unit = activeTier.unit || "sq. ft.";
    const lines = [
      `Hello ${siteName}, I would like a quote for custom *${materialLabel || "CNC Cutting"}*.`,
      `Thickness: *${activeTier.label}* (${formatCurrency(activeTier.price, currency)} / ${unit})`,
    ];
    if (areaSqFt > 0) {
      lines.push(`Size: ${parsedW} × ${parsedH} ft (${areaSqFt} ${unit})`);
      lines.push(
        `Estimated Raw Price: *${formatCurrency(estimatedRawTotal, currency)}*`
      );
    }
    lines.push(
      `Finish Preference: ${
        includeColor
          ? "Custom Color Finish (color charges extra)"
          : "Raw Finish (as listed)"
      }`
    );
    lines.push("Please confirm final price and share customization details.");
    return buildWhatsAppUrl(whatsappPhone, lines.join("\n"));
  }, [
    activeTier,
    areaSqFt,
    currency,
    estimatedRawTotal,
    includeColor,
    materialLabel,
    parsedH,
    parsedW,
    siteName,
    whatsappEnabled,
    whatsappPhone,
  ]);

  if (!tiers || tiers.length === 0) return null;

  return (
    <section className="relative overflow-hidden border-y border-[var(--border-subtle)] bg-[var(--surface-muted)]/60 py-20 sm:py-24">
      {/* Subtle decorative background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[var(--brand-primary)]/[0.06] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[var(--brand-accent)]/[0.08] blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          {subheading && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-primary)]/20 bg-[var(--brand-primary)]/[0.07] px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--brand-primary)]">
              <Layers className="h-3.5 w-3.5" />
              {subheading}
            </span>
          )}
          {heading && (
            <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl lg:text-[2.6rem]">
              {heading}
            </h2>
          )}
          {materialLabel && (
            <p className="mt-3 text-base font-medium text-neutral-600 sm:text-lg">
              {materialLabel}
            </p>
          )}
        </div>

        {/* Rate Cards */}
        <div
          className={cn(
            "mt-12 grid grid-cols-1 gap-6",
            tiers.length === 2
              ? "md:grid-cols-2 max-w-4xl mx-auto"
              : tiers.length >= 3
                ? "md:grid-cols-3"
                : "max-w-md mx-auto"
          )}
        >
          {tiers.map((tier, idx) => {
            const isPopular = Boolean(tier.popular);
            const isSelected = idx === safeIdx;
            const unit = tier.unit || "sq. ft.";
            const depthWidth = Math.min(100, Math.max(15, tier.depthPercent ?? (idx + 1) * 33));
            const tierWaUrl = buildTierMessage(tier);

            return (
              <motion.div
                key={`${tier.label}-${idx}`}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                onClick={() => setSelectedIdx(idx)}
                className={cn(
                  "group relative flex h-full cursor-pointer flex-col rounded-3xl border p-7 transition-all duration-300 sm:p-8",
                  isPopular
                    ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white shadow-xl shadow-[var(--brand-primary)]/20 md:-translate-y-2"
                    : "border-[var(--border-subtle)] bg-white text-neutral-950 shadow-xs hover:-translate-y-1 hover:border-[var(--brand-primary)]/40 hover:shadow-lg",
                  !isPopular &&
                    isSelected &&
                    "ring-2 ring-[var(--brand-primary)]/35 border-[var(--brand-primary)]/60"
                )}
              >
                {/* Badge row */}
                <div className="flex min-h-[28px] items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide",
                      isPopular
                        ? "bg-white/15 text-white"
                        : "bg-[var(--brand-primary)]/[0.08] text-[var(--brand-primary)]"
                    )}
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    {tier.label}
                  </span>
                  {tier.badge && (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                        isPopular
                          ? "bg-amber-400 text-neutral-950"
                          : "bg-amber-50 text-amber-800 border border-amber-200/80"
                      )}
                    >
                      <Sparkles className="h-3 w-3" />
                      {tier.badge}
                    </span>
                  )}
                </div>

                {/* Price */}
                <div className="mt-6 flex items-baseline gap-2">
                  <span className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl">
                    {formatCurrency(tier.price, currency)}
                  </span>
                  <span
                    className={cn(
                      "text-sm font-medium",
                      isPopular ? "text-white/80" : "text-neutral-500"
                    )}
                  >
                    / {unit}
                  </span>
                </div>

                {/* Thickness depth indicator */}
                <div className="mt-5">
                  <div className="flex items-center justify-between text-[11px] font-medium">
                    <span
                      className={
                        isPopular ? "text-white/75" : "text-neutral-500"
                      }
                    >
                      3D Carving Depth
                    </span>
                    <span
                      className={cn(
                        "font-semibold",
                        isPopular ? "text-amber-300" : "text-[var(--brand-primary)]"
                      )}
                    >
                      {tier.label}
                    </span>
                  </div>
                  <div
                    className={cn(
                      "mt-1.5 h-2 w-full overflow-hidden rounded-full",
                      isPopular ? "bg-white/15" : "bg-neutral-100"
                    )}
                  >
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        isPopular ? "bg-amber-400" : "bg-[var(--brand-primary)]"
                      )}
                      style={{ width: `${depthWidth}%` }}
                    />
                  </div>
                </div>

                {tier.description && (
                  <p
                    className={cn(
                      "mt-5 text-sm leading-relaxed",
                      isPopular ? "text-white/85" : "text-neutral-600"
                    )}
                  >
                    {tier.description}
                  </p>
                )}

                {tier.highlights && tier.highlights.length > 0 && (
                  <ul
                    className={cn(
                      "mt-6 flex-1 space-y-2.5 border-t pt-5 text-sm",
                      isPopular ? "border-white/15" : "border-neutral-100"
                    )}
                  >
                    {tier.highlights.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <CheckCircle2
                          className={cn(
                            "mt-0.5 h-4 w-4 shrink-0",
                            isPopular
                              ? "text-amber-300"
                              : "text-[var(--brand-primary)]"
                          )}
                        />
                        <span
                          className={
                            isPopular ? "text-white/90" : "text-neutral-700"
                          }
                        >
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Per-card WhatsApp CTA */}
                {tierWaUrl && (
                  <div
                    className="mt-7"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <WhatsAppButton
                      href={tierWaUrl}
                      label={`${whatsappButtonLabel} (${tier.label})`}
                      className={cn(
                        "w-full",
                        isPopular &&
                          "bg-white text-[var(--brand-primary)] hover:bg-neutral-100"
                      )}
                    />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Custom Color Notice Banner */}
        {(noteTitle || noteDescription) && (
          <div className="mt-8 rounded-2xl border border-amber-200/90 bg-gradient-to-r from-amber-50 via-white to-amber-50/70 p-5 shadow-xs sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                  <Palette className="h-6 w-6" />
                </div>
                <div>
                  {noteTitle && (
                    <h3 className="text-base font-bold text-neutral-950 sm:text-lg">
                      {noteTitle}
                    </h3>
                  )}
                  {noteDescription && (
                    <p className="mt-1 text-sm leading-relaxed text-neutral-700">
                      {noteDescription}
                    </p>
                  )}
                </div>
              </div>
              <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-amber-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-amber-900 shadow-xs">
                Custom Finish · Extra Charge
              </span>
            </div>
          </div>
        )}

        {/* Interactive Quick Sq. Ft. Estimator */}
        {showEstimator && activeTier && (
          <div className="mt-8 rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-4 lg:flex-1">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
                    <Calculator className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-neutral-950">
                      Quick Estimate Calculator
                    </h3>
                    <p className="text-xs text-neutral-500">
                      Enter your size in feet to get an instant raw-finish estimate
                    </p>
                  </div>
                </div>

                {/* Thickness pills */}
                <div className="flex flex-wrap gap-2">
                  {tiers.map((t, idx) => (
                    <button
                      key={`est-${t.label}-${idx}`}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      className={cn(
                        "cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-semibold transition",
                        idx === safeIdx
                          ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white shadow-xs"
                          : "border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-neutral-300 hover:bg-white"
                      )}
                    >
                      {t.label} · {formatCurrency(t.price, currency)}/{t.unit || "sq. ft."}
                    </button>
                  ))}
                </div>

                {/* Dimensions + Finish */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-neutral-600">
                      Width (ft)
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={widthFt}
                      onChange={(e) => setWidthFt(e.target.value)}
                      className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm font-semibold text-neutral-900 focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-medium text-neutral-600">
                      Height (ft)
                    </span>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={heightFt}
                      onChange={(e) => setHeightFt(e.target.value)}
                      className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm font-semibold text-neutral-900 focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
                    />
                  </label>
                  <div>
                    <span className="mb-1 block text-xs font-medium text-neutral-600">
                      Finish Option
                    </span>
                    <button
                      type="button"
                      onClick={() => setIncludeColor((v) => !v)}
                      className={cn(
                        "flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition",
                        includeColor
                          ? "border-amber-400 bg-amber-50 text-amber-900"
                          : "border-neutral-300 bg-neutral-50 text-neutral-700 hover:bg-white"
                      )}
                    >
                      <Palette className="h-3.5 w-3.5" />
                      {includeColor ? "Custom Color (+Extra)" : "Raw Finish"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Estimated output box */}
              <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--site-bg)] p-5 lg:w-80 lg:shrink-0">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Estimated Raw Cost
                  </p>
                  <p className="mt-1.5 font-[family-name:var(--font-display)] text-3xl font-bold text-neutral-950 sm:text-4xl">
                    {formatCurrency(estimatedRawTotal, currency)}
                  </p>
                  <p className="mt-1 text-xs text-neutral-600">
                    {areaSqFt} {activeTier.unit || "sq. ft."} ×{" "}
                    {formatCurrency(activeTier.price, currency)} ({activeTier.label})
                  </p>
                  {includeColor && (
                    <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-900 border border-amber-200/70">
                      + Custom color & paint charges will be quoted extra on WhatsApp.
                    </p>
                  )}
                </div>
                {estimatorMessage && (
                  <WhatsAppButton
                    href={estimatorMessage}
                    label="Send Estimate on WhatsApp"
                    className="mt-4 w-full"
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
