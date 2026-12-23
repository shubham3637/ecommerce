import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { SafeHtml } from "@/components/common/SafeHtml";
import { JsonLd } from "@/components/common/JsonLd";
import { Breadcrumbs } from "@/components/website/Breadcrumbs";
import { EnquiryForm } from "@/components/website/EnquiryForm";
import { ProductImageGallery } from "@/components/website/ProductImageGallery";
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
            availability: "https://schema.org/InStock",
          }
        : {
            "@type": "Offer",
            url: productUrl,
            price: priceInfo.minPrice,
            priceCurrency: product.currency || "INR",
            itemCondition: "https://schema.org/NewCondition",
            availability: "https://schema.org/InStock",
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
        {/* Interactive Image Slider + Fullscreen Lightbox */}
        <ProductImageGallery
          images={product.images || []}
          productName={product.name}
        />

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
