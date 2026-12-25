import { DEFAULT_CURRENCY, DEFAULT_LOCALE } from "@/constants";

export function formatCurrency(
  amount: number,
  currency: string = DEFAULT_CURRENCY,
  locale: string = DEFAULT_LOCALE
): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return currency === "INR" ? `₹${amount.toFixed(0)}` : `${currency} ${amount.toFixed(2)}`;
  }
}

export function formatDate(date: string | Date | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat(DEFAULT_LOCALE, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

export function formatDateTime(date: string | Date | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat(DEFAULT_LOCALE, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

export function truncate(text: string, max = 140): string {
  if (!text) return "";
  if (text.length <= max) return text;
  return `${text.slice(0, max).trimEnd()}…`;
}

export function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let idx = 0;
  let value = bytes;
  while (value >= 1024 && idx < units.length - 1) {
    value /= 1024;
    idx += 1;
  }
  return `${value.toFixed(idx === 0 ? 0 : 1)} ${units[idx]}`;
}

export function getProductPriceRange(product: {
  price: number;
  compareAtPrice?: number | null;
  currency?: string;
  variants?: { price: number; compareAtPrice?: number | null }[];
}): {
  display: string;
  minPrice: number;
  maxPrice: number;
  hasRange: boolean;
  compareAt: number | null;
} {
  const valid = (product.variants || []).filter(
    (v) => typeof v.price === "number" && Number.isFinite(v.price)
  );
  if (valid.length === 0) {
    return {
      display: formatCurrency(product.price, product.currency),
      minPrice: product.price,
      maxPrice: product.price,
      hasRange: false,
      compareAt: product.compareAtPrice ?? null,
    };
  }
  const prices = valid.map((v) => v.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const hasRange = minPrice !== maxPrice;
  const display = hasRange
    ? `${formatCurrency(minPrice, product.currency)} – ${formatCurrency(maxPrice, product.currency)}`
    : formatCurrency(minPrice, product.currency);
  const firstCompare =
    !hasRange && valid[0]?.compareAtPrice ? valid[0].compareAtPrice : null;

  return { display, minPrice, maxPrice, hasRange, compareAt: firstCompare };
}

export function buildGoogleMapsUrl(address: string | undefined): string {
  const clean = (address || "").trim();
  if (!clean) return "";
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(clean)}`;
}

export function buildTelHref(phone: string | undefined): string {
  const clean = (phone || "").replace(/[^\d+]/g, "");
  return clean ? `tel:${clean}` : "";
}
