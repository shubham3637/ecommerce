import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowRight, Package } from "lucide-react";
import { SafeImage } from "@/components/website/SafeImage";
import { CatalogFilterBar } from "@/components/website/CatalogFilterBar";
import { Breadcrumbs } from "@/components/website/Breadcrumbs";
import { WhatsAppButton } from "@/components/website/WhatsAppButton";
import { JsonLd } from "@/components/common/JsonLd";
import { EmptyState } from "@/components/common/EmptyState";
import { FadeIn } from "@/components/common/MotionPrimitives";
import { getWebsiteSettings } from "@/services/settings";
import {
  getActiveCategories,
  getPublishedProducts,
} from "@/services/public-data";
import { formatCurrency, getProductPriceRange } from "@/lib/utils/format";
import { buildPageMetadata, getSiteUrl } from "@/lib/utils/seo";
import { buildProductWhatsAppUrl } from "@/lib/utils/whatsapp";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; page?: string }>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const { settings } = await getWebsiteSettings();
  const isSearch = Boolean(sp.search?.trim());
  const categoryPath =
    sp.category && sp.category !== "all"
      ? `/products?category=${encodeURIComponent(sp.category)}`
      : "/products";
  return buildPageMetadata(undefined, settings, {
    title:
      sp.category && sp.category !== "all"
        ? `Products — ${sp.category.replace(/-/g, " ")}`
        : "Products",
    description: `Explore the full product catalog from ${settings.siteName}.`,
    path: categoryPath,
    forceNoIndex: isSearch,
  });
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    category?: string;
    sort?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page || "1") || 1);
  const limit = 12;

  const [{ settings }, { items: products, total }, categories] = await Promise.all([
    getWebsiteSettings(),
    getPublishedProducts({
      limit,
      page,
      search: sp.search,
      categorySlug: sp.category,
      sort: sp.sort,
    }),
    getActiveCategories("product"),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const siteUrl = getSiteUrl();
  const listSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Products",
    url: `${siteUrl}/products`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.map((p, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${siteUrl}/products/${p.slug}`,
        name: p.name,
      })),
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <JsonLd data={listSchema} />
      <Breadcrumbs items={[{ label: "Products", href: "/products" }]} />
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
          Catalog
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-neutral-950">
          Products
        </h1>
        <p className="mt-3 text-base text-neutral-600">
          Browse our dynamically managed collection of published products.
        </p>
      </div>

      <div className="mb-10">
        <Suspense fallback={null}>
          <CatalogFilterBar
            categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
            basePath="/products"
            placeholder="Search products by name or SKU..."
          />
        </Suspense>
      </div>

      {products.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="No products matched your criteria"
          description="Try clearing filters or explore other categories."
          action={
            <Link
              href="/products"
              className="inline-flex h-10 items-center rounded-xl border border-neutral-300 bg-white px-5 text-sm font-medium text-neutral-800 hover:bg-neutral-50"
            >
              Reset filters
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((prod, i) => {
              const priceInfo = getProductPriceRange(prod);
              const firstVariant = prod.variants?.[0] || null;
              const waUrl = buildProductWhatsAppUrl(
                settings.whatsapp,
                settings.siteName,
                {
                  ...prod,
                  selectedVariant: firstVariant
                    ? {
                        label: firstVariant.label,
                        price: firstVariant.price,
                        sku: firstVariant.sku,
                      }
                    : null,
                }
              );
              return (
              <FadeIn key={prod._id} delay={Math.min(i * 0.03, 0.25)}>
                <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white transition hover:-translate-y-0.5 hover:shadow-lg">
                  <Link href={`/products/${prod.slug}`} className="block">
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-100">
                      {prod.images?.[0]?.url ? (
                        <SafeImage
                          src={prod.images[0].url}
                          alt={prod.images[0].alt || prod.name}
                          fill
                          className="object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-neutral-400">
                          No image
                        </div>
                      )}
                      {prod.category?.name && (
                        <span className="absolute left-3 top-3 rounded-full bg-white/92 px-2.5 py-0.5 text-[11px] font-medium text-neutral-800">
                          {prod.category.name}
                        </span>
                      )}
                    </div>
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <Link href={`/products/${prod.slug}`} className="flex flex-1 flex-col">
                      <h2 className="text-base font-semibold text-neutral-900 group-hover:text-[var(--brand-primary)] transition">
                        {prod.name}
                      </h2>
                      <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-relaxed text-neutral-600">
                        {prod.shortDescription}
                      </p>
                      <div className="mt-4 flex items-center justify-between pt-3 border-t border-neutral-100">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="text-lg font-bold text-neutral-950">
                            {priceInfo.display}
                          </span>
                          {!priceInfo.hasRange && priceInfo.compareAt ? (
                            <span className="text-xs text-neutral-400 line-through">
                              {formatCurrency(priceInfo.compareAt, prod.currency)}
                            </span>
                          ) : null}
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-neutral-400 transition group-hover:translate-x-0.5 group-hover:text-[var(--brand-primary)]" />
                      </div>
                      {prod.variants && prod.variants.length > 0 && (
                        <p className="mt-1 text-[11px] font-medium text-[var(--brand-primary)]">
                          {prod.variants.length} size options available
                        </p>
                      )}
                    </Link>
                    {waUrl && (
                      <WhatsAppButton
                        href={waUrl}
                        label="WhatsApp Inquiry"
                        size="sm"
                        className="mt-3 w-full"
                      />
                    )}
                  </div>
                </div>
              </FadeIn>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }).map((_, i) => {
                const p = i + 1;
                const q = new URLSearchParams();
                if (sp.search) q.set("search", sp.search);
                if (sp.category) q.set("category", sp.category);
                if (sp.sort) q.set("sort", sp.sort);
                q.set("page", String(p));
                return (
                  <Link
                    key={p}
                    href={`/products?${q.toString()}`}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium transition ${
                      p === page
                        ? "bg-[var(--brand-primary)] text-white"
                        : "border border-[var(--border-subtle)] bg-white text-neutral-700 hover:bg-neutral-50"
                    }`}
                  >
                    {p}
                  </Link>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
