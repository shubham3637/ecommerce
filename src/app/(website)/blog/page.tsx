import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowRight, BookOpen } from "lucide-react";
import { SafeImage } from "@/components/website/SafeImage";
import { CatalogFilterBar } from "@/components/website/CatalogFilterBar";
import { Breadcrumbs } from "@/components/website/Breadcrumbs";
import { JsonLd } from "@/components/common/JsonLd";
import { EmptyState } from "@/components/common/EmptyState";
import { FadeIn } from "@/components/common/MotionPrimitives";
import { getWebsiteSettings } from "@/services/settings";
import { getActiveCategories, getPublishedBlogs } from "@/services/public-data";
import { formatDate } from "@/lib/utils/format";
import { buildPageMetadata, getSiteUrl } from "@/lib/utils/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; tag?: string }>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const { settings } = await getWebsiteSettings();
  const isSearch = Boolean(sp.search?.trim());
  const path =
    sp.category && sp.category !== "all"
      ? `/blog?category=${encodeURIComponent(sp.category)}`
      : "/blog";
  return buildPageMetadata(undefined, settings, {
    title: "Blog & Journal",
    description: `Articles, stories, and guides from ${settings.siteName}.`,
    path,
    forceNoIndex: isSearch,
  });
}

export default async function BlogListPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; category?: string; tag?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const { settings } = await getWebsiteSettings();
  if (!settings.features?.showBlogs) notFound();
  const page = Math.max(1, Number(sp.page || "1") || 1);
  const [{ items: blogs, total }, categories] = await Promise.all([
    getPublishedBlogs({
      limit: 9,
      page,
      search: sp.search,
      categorySlug: sp.category,
      tag: sp.tag,
    }),
    getActiveCategories("blog"),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / 9));
  const siteUrl = getSiteUrl();
  const blogListSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Blog & Insights",
    url: `${siteUrl}/blog`,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <JsonLd data={blogListSchema} />
      <Breadcrumbs items={[{ label: "Blog", href: "/blog" }]} />
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-primary)]">
          Journal
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-neutral-950">
          Blog & Insights
        </h1>
        <p className="mt-3 text-base text-neutral-600">
          Perspectives, announcements, and guides published directly from our CMS.
        </p>
      </div>

      <div className="mb-10">
        <Suspense fallback={null}>
          <CatalogFilterBar
            categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
            basePath="/blog"
            showSort={false}
            placeholder="Search articles or tags..."
          />
        </Suspense>
      </div>

      {blogs.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="No articles found"
          description="New articles and insights will be published here soon."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((post, i) => (
              <FadeIn key={post._id} delay={i * 0.04}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-white transition hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
                    {post.featuredImage ? (
                      <SafeImage
                        src={post.featuredImage}
                        alt={post.featuredImageAlt || post.title}
                        fill
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-neutral-300">
                        <BookOpen className="h-10 w-10" />
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center gap-2 text-xs text-neutral-500">
                      {post.category?.name && (
                        <span className="font-semibold text-[var(--brand-primary)]">
                          {post.category.name}
                        </span>
                      )}
                      <span>·</span>
                      <span>{formatDate(post.publishedAt || post.createdAt)}</span>
                    </div>
                    <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold leading-snug text-neutral-950 group-hover:text-[var(--brand-primary)] transition">
                      {post.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-neutral-600">
                      {post.excerpt}
                    </p>
                    <div className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-[var(--brand-primary)]">
                      Read article <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </Link>
              </FadeIn>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }).map((_, i) => {
                const p = i + 1;
                return (
                  <Link
                    key={p}
                    href={`/blog?page=${p}`}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium ${
                      p === page
                        ? "bg-[var(--brand-primary)] text-white"
                        : "border border-[var(--border-subtle)] bg-white text-neutral-700"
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
