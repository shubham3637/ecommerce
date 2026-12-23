import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Package } from "lucide-react";
import { SafeImage } from "@/components/website/SafeImage";
import { SafeHtml } from "@/components/common/SafeHtml";
import { JsonLd } from "@/components/common/JsonLd";
import { Breadcrumbs } from "@/components/website/Breadcrumbs";
import { EnquiryForm } from "@/components/website/EnquiryForm";
import { ProductPurchasePanel } from "@/components/website/ProductPurchasePanel";
import { getWebsiteSettings } from "@/services/settings";
import { getPublishedProductBySlug } from "@/services/public-data";
import { getProductPriceRange } from "@/lib/utils/format";
import { buildPageMetadata, getSiteUrl, toAbsoluteUrl } from "@/lib/utils/seo";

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

  const siteUrl = getSiteUrl();
  const productUrl = `${siteUrl}/products/${product.slug}`;
  const priceInfo = getProductPriceRange(product);
  const hasVariants = Boolean(product.variants && product.variants.length > 0);
  const totalVariantStock = hasVariants
    ? (product.variants || []).reduce((sum, v) => sum + (v.stock || 0), 0)
    : product.stock;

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
    offers:
      hasVariants && priceInfo.hasRange
        ? {
            "@type": "AggregateOffer",
            url: productUrl,
            lowPrice: priceInfo.minPrice,
            highPrice: priceInfo.maxPrice,
            offerCount: product.variants?.length || 1,
            priceCurrency: product.currency || "INR",
            availability:
              totalVariantStock > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
          }
        : {
            "@type": "Offer",
            url: productUrl,
            price: priceInfo.minPrice,
            priceCurrency: product.currency || "INR",
            itemCondition: "https://schema.org/NewCondition",
            availability:
              totalVariantStock > 0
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

        {/* Info & Dynamic Size-Wise Pricing */}
        <ProductPurchasePanel
          product={product}
          whatsapp={settings.whatsapp}
          siteName={settings.siteName}
          siteUrl={siteUrl}
        />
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
