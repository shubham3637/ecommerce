import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, CheckCircle2, Package } from "lucide-react";
import { SafeImage } from "@/components/website/SafeImage";
import { SafeHtml } from "@/components/common/SafeHtml";
import { JsonLd } from "@/components/common/JsonLd";
import { Breadcrumbs } from "@/components/website/Breadcrumbs";
import { EnquiryForm } from "@/components/website/EnquiryForm";
import { WhatsAppButton } from "@/components/website/WhatsAppButton";
import { Badge } from "@/components/ui/Badge";
import { getWebsiteSettings } from "@/services/settings";
import { getPublishedProductBySlug } from "@/services/public-data";
import { formatCurrency } from "@/lib/utils/format";
import { buildPageMetadata, getSiteUrl, toAbsoluteUrl } from "@/lib/utils/seo";
import { buildProductWhatsAppUrl } from "@/lib/utils/whatsapp";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [{ settings }, product] = await Promise.all([
    getWebsiteSettings(),
    getPublishedProductBySlug(slug),
  ]);
  if (!product) return { title: "Product Not Found" };
  return buildPageMetadata(product.seo, settings, {
    title: product.name,
    description: product.shortDescription,
    path: `/products/${product.slug}`,
    image: product.images?.[0]?.url,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ settings }, product] = await Promise.all([
    getWebsiteSettings(),
    getPublishedProductBySlug(slug),
  ]);
  if (!product) notFound();

  const whatsappUrl = buildProductWhatsAppUrl(
    settings.whatsapp,
    settings.siteName,
    product
  );
  const productUrl = `${getSiteUrl()}/products/${product.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    sku: product.sku || undefined,
    url: productUrl,
    brand: { "@type": "Brand", name: settings.siteName },
    ...(product.category?.name ? { category: product.category.name } : {}),
    image: product.images?.map((i) => toAbsoluteUrl(i.url)) || [],
    offers: {
      "@type": "Offer",
      url: productUrl,
      price: product.price,
      priceCurrency: product.currency || "INR",
      itemCondition: "https://schema.org/NewCondition",
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: settings.siteName },
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <JsonLd data={jsonLd} />
      <Breadcrumbs
        items={[
          { label: "Products", href: "/products" },
          ...(product.category?.name
            ? [
                {
                  label: product.category.name,
                  href: `/products?category=${product.category.slug}`,
                },
              ]
            : []),
          { label: product.name },
        ]}
      />

      <Link
        href="/products"
        className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 transition hover:text-neutral-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to products
      </Link>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        {/* Images */}
        <div className="space-y-4">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-neutral-100">
            {product.images?.[0]?.url ? (
              <SafeImage
                src={product.images[0].url}
                alt={product.images[0].alt || product.name}
                fill
                priority
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-neutral-400">
                <Package className="h-12 w-12" />
              </div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.slice(1, 5).map((img, i) => (
                <div
                  key={i}
                  className="relative aspect-square overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-neutral-100"
                >
                  <SafeImage
                    src={img.url}
                    alt={img.alt || product.name}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            {product.category?.name && (
              <Badge variant="default">{product.category.name}</Badge>
            )}
            <Badge variant={product.stock > 0 ? "success" : "warning"}>
              {product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}
            </Badge>
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-neutral-950 sm:text-4xl">
            {product.name}
          </h1>
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-neutral-950">
              {formatCurrency(product.price, product.currency)}
            </span>
            {product.compareAtPrice ? (
              <span className="text-lg text-neutral-400 line-through">
                {formatCurrency(product.compareAtPrice, product.currency)}
              </span>
            ) : null}
          </div>
          {product.shortDescription && (
            <p className="text-base leading-relaxed text-neutral-600">
              {product.shortDescription}
            </p>
          )}
          {product.sku && (
            <p className="text-xs font-medium uppercase tracking-wider text-neutral-400">
              SKU: {product.sku}
            </p>
          )}

          {product.specifications?.length > 0 && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
              <h2 className="mb-3 text-sm font-semibold text-neutral-900">
                Specifications
              </h2>
              <dl className="divide-y divide-neutral-100 text-sm">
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

          <div className="space-y-3 pt-1">
            {whatsappUrl && (
              <WhatsAppButton
                href={whatsappUrl}
                label={settings.whatsapp?.buttonLabel || "Inquire on WhatsApp"}
                size="lg"
                className="w-full sm:w-auto"
              />
            )}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]/60 p-5 flex items-center gap-3 text-sm text-neutral-700">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[var(--brand-primary)]" />
              <span>Have a question about bulk pricing or custom specifications? Message us on WhatsApp or enquire below.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Full Description */}
      {product.description && (
        <div className="mt-16 rounded-3xl border border-[var(--border-subtle)] bg-white p-8 sm:p-10">
          <h2 className="mb-4 font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-950">
            Overview
          </h2>
          <SafeHtml html={product.description} />
        </div>
      )}

      {/* Product Enquiry Form */}
      <div className="mt-16 rounded-3xl border border-[var(--border-subtle)] bg-white p-8 sm:p-10">
        <div className="mb-6 max-w-xl">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-950">
            Enquire about {product.name}
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Submit your request and our team will get back to you promptly.
          </p>
        </div>
        <EnquiryForm
          source="product"
          referenceId={product._id}
          defaultSubject={`Enquiry: ${product.name}`}
          submitLabel="Request information"
        />
      </div>
    </div>
  );
}
