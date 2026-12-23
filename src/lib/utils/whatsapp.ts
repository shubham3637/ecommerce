import { formatCurrency } from "@/lib/utils/format";
import { toAbsoluteUrl } from "@/lib/utils/seo";
import type { WhatsAppSettings } from "@/types";

export const DEFAULT_WHATSAPP_GENERAL_TEMPLATE =
  "Hello {{siteName}}, I would like to inquire about your products.";

export const DEFAULT_WHATSAPP_PRODUCT_TEMPLATE =
  "Hello {{siteName}}, I am interested in *{{productName}}* ({{price}}).\nSKU: {{sku}}\nLink: {{productUrl}}\nPlease share availability and details.";

export function normalizeWhatsAppNumber(raw: string): string {
  const digits = (raw || "").replace(/\D/g, "");
  if (!digits) return "";
  // Auto-prefix India country code 91 if user enters a 10-digit mobile number
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function interpolateWhatsAppTemplate(
  template: string,
  vars: Record<string, string>
): string {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key: string) => vars[key] ?? "");
}

export function buildWhatsAppUrl(phone: string, message: string): string | null {
  const normalized = normalizeWhatsAppNumber(phone);
  if (!normalized) return null;
  const encoded = encodeURIComponent(message.trim());
  return encoded
    ? `https://wa.me/${normalized}?text=${encoded}`
    : `https://wa.me/${normalized}`;
}

export function buildGeneralWhatsAppUrl(
  wa: WhatsAppSettings | undefined,
  siteName: string
): string | null {
  if (!wa?.enabled) return null;
  const tpl = wa.defaultMessage?.trim() || DEFAULT_WHATSAPP_GENERAL_TEMPLATE;
  const message = interpolateWhatsAppTemplate(tpl, { siteName });
  return buildWhatsAppUrl(wa.phoneNumber, message);
}

export function buildProductWhatsAppUrl(
  wa: WhatsAppSettings | undefined,
  siteName: string,
  product: {
    name: string;
    slug: string;
    sku?: string;
    price: number;
    currency?: string;
    whatsappMessage?: string;
    selectedVariant?: {
      label: string;
      price: number;
      sku?: string;
    } | null;
  },
  siteOrigin?: string
): string | null {
  if (!wa?.enabled) return null;
  const template =
    product.whatsappMessage?.trim() ||
    wa.productMessageTemplate?.trim() ||
    DEFAULT_WHATSAPP_PRODUCT_TEMPLATE;

  const variant = product.selectedVariant;
  const effectivePrice = variant ? variant.price : product.price;
  const effectiveSku = (variant?.sku || product.sku || "N/A").trim();
  const effectiveName = variant
    ? `${product.name} (${variant.label})`
    : product.name;
  const productUrl = siteOrigin
    ? `${siteOrigin.replace(/\/+$/, "")}/products/${product.slug}`
    : toAbsoluteUrl(`/products/${product.slug}`);

  const message = interpolateWhatsAppTemplate(template, {
    siteName,
    productName: effectiveName,
    size: variant?.label || "",
    variant: variant?.label || "",
    price: formatCurrency(effectivePrice, product.currency),
    sku: effectiveSku,
    productUrl,
  });

  return buildWhatsAppUrl(wa.phoneNumber, message);
}
