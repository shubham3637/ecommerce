import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { SafeImage } from "@/components/website/SafeImage";
import { SafeHtml } from "@/components/common/SafeHtml";
import { JsonLd } from "@/components/common/JsonLd";
import { Breadcrumbs } from "@/components/website/Breadcrumbs";
import { Badge } from "@/components/ui/Badge";
import { getWebsiteSettings } from "@/services/settings";
import { getPublishedBlogBySlug } from "@/services/public-data";
import { formatDate } from "@/lib/utils/format";
import { buildPageMetadata, getSiteUrl, toAbsoluteUrl } from "@/lib/utils/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [{ settings }, post] = await Promise.all([
    getWebsiteSettings(),
    getPublishedBlogBySlug(slug),
  ]);
  if (!post) return { title: "Article Not Found" };
  return buildPageMetadata(post.seo, settings, {
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    image: post.featuredImage,
    ogType: "article",
    publishedTime: post.publishedAt || post.createdAt,
    author: post.authorName || settings.siteName,
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ settings }, post] = await Promise.all([
    getWebsiteSettings(),
    getPublishedBlogBySlug(slug),
  ]);
  if (!settings.features?.showBlogs || !post) notFound();

  const postUrl = `${getSiteUrl()}/blog/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
    ...(post.featuredImage ? { image: toAbsoluteUrl(post.featuredImage) } : {}),
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.publishedAt || post.createdAt,
    ...(post.tags?.length ? { keywords: post.tags.join(", ") } : {}),
    author: { "@type": "Person", name: post.authorName || settings.siteName },
    publisher: {
      "@type": "Organization",
      name: settings.siteName,
      ...(settings.logo ? { logo: { "@type": "ImageObject", url: toAbsoluteUrl(settings.logo) } } : {}),
    },
  };

  return (
    <article className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <JsonLd data={jsonLd} />
      <Breadcrumbs
        items={[
          { label: "Blog", href: "/blog" },
          ...(post.category?.name
            ? [
                {
                  label: post.category.name,
                  href: `/blog?category=${post.category.slug}`,
                },
              ]
            : []),
          { label: post.title },
        ]}
      />

      <Link
        href="/blog"
        className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 hover:text-neutral-900"
      >
        <ArrowLeft className="h-4 w-4" /> Back to journal
      </Link>

      <header className="space-y-4">
        {post.category?.name && <Badge>{post.category.name}</Badge>}
        <h1 className="font-[family-name:var(--font-display)] text-3xl font-bold leading-tight tracking-tight text-neutral-950 sm:text-5xl">
          {post.title}
        </h1>
        {post.excerpt && (
          <p className="text-lg leading-relaxed text-neutral-600">{post.excerpt}</p>
        )}
        <div className="flex flex-wrap items-center gap-4 pt-2 text-sm text-neutral-500">
          {post.authorName && (
            <span className="inline-flex items-center gap-1.5">
              <User className="h-4 w-4" /> {post.authorName}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-4 w-4" />{" "}
            {formatDate(post.publishedAt || post.createdAt)}
          </span>
        </div>
      </header>

      {post.featuredImage && (
        <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-neutral-100">
          <SafeImage
            src={post.featuredImage}
            alt={post.featuredImageAlt || post.title}
            fill
            priority
            className="object-cover"
          />
        </div>
      )}

      <div className="mt-10 rounded-3xl border border-[var(--border-subtle)] bg-white p-6 sm:p-12">
        <SafeHtml html={post.content} />
      </div>

      {post.tags?.length > 0 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <Link
              key={tag}
              href={`/blog?tag=${encodeURIComponent(tag)}`}
              className="rounded-full border border-[var(--border-subtle)] bg-white px-3.5 py-1 text-xs font-medium text-neutral-700 hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
            >
              #{tag}
            </Link>
          ))}
        </div>
      )}
    </article>
  );
}
