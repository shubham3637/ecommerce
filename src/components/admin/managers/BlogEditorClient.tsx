"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Card, CardContent } from "@/components/ui/Card";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { SeoFields } from "@/components/admin/SeoFields";
import { apiFetch } from "@/hooks/useAdminApi";
import { slugify } from "@/lib/utils/slug";
import type { PublishStatus, SeoMeta } from "@/types";

export interface BlogFormInitial {
  _id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  featuredImageAlt: string;
  category: string | { _id: string } | null;
  tags: string[];
  authorName: string;
  status: PublishStatus;
  seo: SeoMeta;
}

export function BlogEditorClient({ initial }: { initial?: BlogFormInitial }) {
  const router = useRouter();
  const isEdit = Boolean(initial?._id);

  const [categories, setCategories] = React.useState<{ _id: string; name: string }[]>([]);
  const [title, setTitle] = React.useState(initial?.title || "");
  const [slug, setSlug] = React.useState(initial?.slug || "");
  const [slugTouched, setSlugTouched] = React.useState(isEdit);
  const [excerpt, setExcerpt] = React.useState(initial?.excerpt || "");
  const [content, setContent] = React.useState(initial?.content || "");
  const [featuredImage, setFeaturedImage] = React.useState(initial?.featuredImage || "");
  const [featuredImageAlt, setFeaturedImageAlt] = React.useState(initial?.featuredImageAlt || "");
  const [category, setCategory] = React.useState(
    typeof initial?.category === "string"
      ? initial.category
      : initial?.category?._id || ""
  );
  const [tagsStr, setTagsStr] = React.useState((initial?.tags || []).join(", "));
  const [authorName, setAuthorName] = React.useState(initial?.authorName || "");
  const [status, setStatus] = React.useState<PublishStatus>(initial?.status || "draft");
  const [seo, setSeo] = React.useState<SeoMeta>(
    initial?.seo || { title: "", description: "", keywords: [], ogImage: "", canonicalUrl: "" }
  );
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    apiFetch<{ _id: string; name: string }[]>("/api/categories?scope=admin&type=blog").then(
      (res) => {
        if (res.success && res.data) setCategories(res.data);
      }
    );
  }, []);

  const save = async (overrideStatus?: PublishStatus) => {
    if (!title.trim() || content.trim().length < 10) {
      toast.error("Title and article content are required.");
      return;
    }
    setSaving(true);
    const payload = {
      title: title.trim(),
      slug: slugify(slug || title),
      excerpt,
      content,
      featuredImage,
      featuredImageAlt,
      category: category || null,
      tags: tagsStr
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      authorName,
      status: overrideStatus || status,
      seo,
    };

    const res = await apiFetch<{ _id: string }>(
      isEdit ? `/api/blogs/${initial!._id}` : "/api/blogs",
      {
        method: isEdit ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      }
    );
    setSaving(false);

    if (!res.success) {
      toast.error(res.error || "Failed to save blog post");
      return;
    }
    toast.success(isEdit ? "Blog post saved" : "Blog post created");
    if (overrideStatus) setStatus(overrideStatus);
    if (!isEdit && res.data?._id) {
      router.push(`/admin/blogs/${res.data._id}`);
    } else {
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin/blogs"
            className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-neutral-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to blogs
          </Link>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
            {isEdit ? "Edit Blog Post" : "Write New Blog Post"}
          </h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" loading={saving} onClick={() => save("draft")}>
            Save Draft
          </Button>
          <Button loading={saving} onClick={() => save("published")}>
            <Save className="h-4 w-4" /> Publish Post
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Article Title"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
            />
            <Input
              label="URL Slug"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              hint={`URL: /blog/${slug || "your-post"}`}
            />
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Uncategorized</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </Select>
            <Input
              label="Author Name"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Defaults to your admin name"
            />
            <Input
              label="Tags (comma separated)"
              value={tagsStr}
              onChange={(e) => setTagsStr(e.target.value)}
              placeholder="design, ecommerce, strategy"
            />
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as PublishStatus)}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </Select>
          </div>

          <Textarea
            label="Excerpt"
            rows={2}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Short summary displayed on blog cards"
          />

          <div className="space-y-2">
            <ImageUploadField
              label="Featured Image"
              value={featuredImage}
              onChange={setFeaturedImage}
              folder="blogs"
            />
            {featuredImage && (
              <Input
                label="Featured Image Alt Text"
                value={featuredImageAlt}
                onChange={(e) => setFeaturedImageAlt(e.target.value)}
              />
            )}
          </div>

          <RichTextEditor
            label="Content *"
            value={content}
            onChange={setContent}
            minHeight={340}
          />
        </CardContent>
      </Card>

      <SeoFields
        value={seo}
        onChange={setSeo}
        previewPath={`/blog/${slug || "article-slug"}`}
      />
    </div>
  );
}
