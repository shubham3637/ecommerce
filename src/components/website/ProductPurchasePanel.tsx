"use client";

import * as React from "react";
import { CheckCircle2, Ruler } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { WhatsAppButton } from "@/components/website/WhatsAppButton";
import { formatCurrency } from "@/lib/utils/format";
import { buildProductWhatsAppUrl } from "@/lib/utils/whatsapp";
import { cn } from "@/lib/utils/cn";
import type { PublicProductVariant } from "@/services/public-data";
import type { WhatsAppSettings } from "@/types";

interface ProductPurchasePanelProps {
  product: {
    name: string;
    slug: string;
    sku: string;
    shortDescription: string;
    price: number;
    compareAtPrice: number | null;
    currency: string;
    stock: number;
    category: { name: string } | null;
    specifications: { label: string; value: string }[];
    variants?: PublicProductVariant[];
    whatsappMessage?: string;
  };
  whatsapp: WhatsAppSettings;
  siteName: string;
  siteUrl: string;
}

export function ProductPurchasePanel({
  product,
  whatsapp,
  siteName,
  siteUrl,
}: ProductPurchasePanelProps) {
  const variants = React.useMemo(
    () => (product.variants || []).filter((v) => v?.label?.trim()),
    [product.variants]
  );
  const hasVariants = variants.length > 0;
  const [selectedIdx, setSelectedIdx] = React.useState(0);
  const activeVariant = hasVariants ? variants[selectedIdx] || variants[0] : null;

  const displayPrice = activeVariant ? activeVariant.price : product.price;
  const displayCompareAt = activeVariant
    ? activeVariant.compareAtPrice
    : product.compareAtPrice;
  const displayStock = activeVariant ? activeVariant.stock : product.stock;
  const displaySku = (activeVariant?.sku || product.sku || "").trim();

  const discountPercent =
    displayCompareAt && displayCompareAt > displayPrice
      ? Math.round(((displayCompareAt - displayPrice) / displayCompareAt) * 100)
      : 0;

  const whatsappUrl = buildProductWhatsAppUrl(
    whatsapp,
    siteName,
    {
      name: product.name,
      slug: product.slug,
      sku: displaySku,
      price: displayPrice,
      currency: product.currency,
      whatsappMessage: product.whatsappMessage,
      selectedVariant: activeVariant
        ? {
            label: activeVariant.label,
            price: activeVariant.price,
            sku: activeVariant.sku,
          }
        : null,
    },
    siteUrl
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {product.category?.name && (
          <Badge variant="default">{product.category.name}</Badge>
        )}
        <Badge variant={displayStock > 0 ? "success" : "warning"}>
          {displayStock > 0 ? `In Stock (${displayStock})` : "Out of Stock"}
        </Badge>
        {discountPercent > 0 && (
          <Badge variant="danger">{discountPercent}% OFF</Badge>
        )}
      </div>

      <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
        {product.name}
      </h1>

      <div className="flex flex-wrap items-baseline gap-3">
        <span
          key={`price-${selectedIdx}`}
          className="text-3xl font-bold text-neutral-950 transition-all"
        >
          {formatCurrency(displayPrice, product.currency)}
        </span>
        {displayCompareAt && displayCompareAt > displayPrice ? (
          <span className="text-lg text-neutral-400 line-through">
            {formatCurrency(displayCompareAt, product.currency)}
          </span>
        ) : null}
        {activeVariant && (
          <span className="text-sm font-medium text-neutral-500">
            for {activeVariant.label}
          </span>
        )}
      </div>

      {/* Dynamic Size / Variant Selector */}
      {hasVariants && (
        <div className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-900">
              <Ruler className="h-4 w-4 text-[var(--brand-primary)]" />
              Select Size
            </span>
            <span className="text-xs font-medium text-neutral-500">
              {variants.length} option{variants.length === 1 ? "" : "s"}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {variants.map((v, idx) => {
              const selected = idx === selectedIdx;
              return (
                <button
                  key={`${v.label}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  aria-pressed={selected}
                  className={cn(
                    "flex flex-col items-start rounded-xl border px-4 py-2.5 text-left transition cursor-pointer",
                    selected
                      ? "border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white shadow-sm"
                      : "border-neutral-300 bg-white text-neutral-800 hover:border-[var(--brand-primary)] hover:bg-neutral-50"
                  )}
                >
                  <span className="text-sm font-semibold leading-tight">
                    {v.label}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 text-xs font-medium",
                      selected ? "text-white/90" : "text-neutral-500"
                    )}
                  >
                    {formatCurrency(v.price, product.currency)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {product.shortDescription && (
        <p className="text-base leading-relaxed text-neutral-600">
          {product.shortDescription}
        </p>
      )}

      {displaySku && (
        <p className="text-xs font-medium uppercase tracking-wider text-neutral-400">
          SKU: {displaySku}
        </p>
      )}

      <div className="space-y-3 pt-1">
        {whatsappUrl && (
          <WhatsAppButton
            href={whatsappUrl}
            label={
              activeVariant
                ? `${whatsapp.buttonLabel || "Inquire on WhatsApp"} (${activeVariant.label})`
                : whatsapp.buttonLabel || "Inquire on WhatsApp"
            }
            size="lg"
            className="w-full sm:w-auto"
          />
        )}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/60 p-5 flex items-center gap-3 text-sm text-neutral-700">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--brand-primary)]" />
          <span>
            Have a question about bulk pricing, custom sizes, or finishes? Message us on WhatsApp or enquire below.
          </span>
        </div>
      </div>

      {product.specifications?.length > 0 && (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
          <h2 className="mb-3 text-sm font-semibold text-neutral-900">
            Specifications
          </h2>
          <dl className="divide-y divide-neutral-100 text-sm">
            {activeVariant && (
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-neutral-500">Selected Size</dt>
                <dd className="font-medium text-neutral-900 text-right">
                  {activeVariant.label}
                </dd>
              </div>
            )}
            {product.specifications.map((sp, i) => (
              <div key={i} className="flex justify-between gap-4 py-2.5">
                <dt className="text-neutral-500">{sp.label}</dt>
                <dd className="font-medium text-neutral-900 text-right">
                  {sp.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
