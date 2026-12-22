"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { SectionBuilder } from "@/components/admin/SectionBuilder";
import { SeoFields } from "@/components/admin/SeoFields";
import { Modal } from "@/components/admin/Modal";
import { apiFetch } from "@/hooks/useAdminApi";
import { slugify } from "@/lib/utils/slug";
import type { PageSection, PublishStatus, SeoMeta } from "@/types";
import { SECTION_TYPE_META } from "@/constants";

export interface PageFormData {
  _id?: string;
  title: string;
  slug: string;
  summary: string;
  status: PublishStatus;
  showInNav: boolean;
  navOrder: number;
  isSystem?: boolean;
  sections: PageSection[];
  seo: SeoMeta;
}

export function PageEditorClient({ initial }: { initial?: PageFormData }) {
  const router = useRouter();
  const isEdit = Boolean(initial?._id);

  const [title, setTitle] = React.useState(initial?.title || "");
  const [slug, setSlug] = React.useState(initial?.slug || "");
  const [summary, setSummary] = React.useState(initial?.summary || "");
  const [status, setStatus] = React.useState<PublishStatus>(
    initial?.status || "draft"
  );
  const [showInNav, setShowInNav] = React.useState(Boolean(initial?.showInNav));
  const [navOrder, setNavOrder] = React.useState(initial?.navOrder || 0);
  const [sections, setSections] = React.useState<PageSection[]>(
    initial?.sections || []
  );
  const [seo, setSeo] = React.useState<SeoMeta>(
    initial?.seo || { title: "", description: "", keywords: [], ogImage: "", canonicalUrl: "" }
  );
  const [saving, setSaving] = React.useState(false);
  const [previewOpen, setPreviewOpen] = React.useState(false);
  const [slugTouched, setSlugTouched] = React.useState(isEdit);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) setSlug(slugify(val));
  };

  const handleSave = async (overrideStatus?: PublishStatus) => {
    if (!title.trim()) {
      toast.error("Please enter a page title.");
      return;
    }
    const finalSlug = slugify(slug || title);
    if (!finalSlug) {
      toast.error("Please enter a valid URL slug.");
      return;
    }
    setSaving(true);
    const payload = {
      title: title.trim(),
      slug: finalSlug,
      summary,
      status: overrideStatus || status,
      showInNav,
      navOrder,
      sections: sections.map((s, idx) => ({ ...s, order: idx })),
      seo,
    };

    const res = await apiFetch<{ _id: string }>(
      isEdit ? `/api/pages/${initial!._id}` : "/api/pages",
      {
        method: isEdit ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      }
    );
    setSaving(false);

    if (!res.success) {
      toast.error(res.error || "Failed to save page");
      return;
    }

    toast.success(isEdit ? "Page saved" : "Page created");
    if (overrideStatus) setStatus(overrideStatus);
    if (!isEdit && res.data?._id) {
      router.push(`/admin/pages/${res.data._id}`);
    } else {
      router.refresh();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin/pages"
            className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-neutral-500 hover:text-neutral-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to pages
          </Link>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
            {isEdit ? `Edit Page: ${title || "Untitled"}` : "Create New Page"}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setPreviewOpen(true)}>
            <Eye className="h-4 w-4" /> Preview Layout
          </Button>
          <Button
            variant="outline"
            loading={saving}
            onClick={() => handleSave("draft")}
          >
            Save Draft
          </Button>
          <Button loading={saving} onClick={() => handleSave("published")}>
            <Save className="h-4 w-4" /> {status === "published" ? "Update & Publish" : "Publish Page"}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-neutral-900">
            Page Settings
          </h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Page Title"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g., About Our Studio"
            />
            <Input
              label="URL Slug"
              required
              value={slug}
              disabled={initial?.isSystem}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(slugify(e.target.value));
              }}
              hint={
                slug === "home"
                  ? "Renders at / (site homepage)"
                  : `Renders at /${slug || "your-slug"}`
              }
            />
          </div>
          <Textarea
            label="Summary"
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Brief internal summary or intro copy"
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 items-end">
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as PublishStatus)}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </Select>
            <Input
              label="Nav Order"
              type="number"
              min={0}
              value={navOrder}
              onChange={(e) => setNavOrder(Number(e.target.value) || 0)}
            />
            <div className="pb-1.5">
              <Switch
                label="Show in header navigation"
                checked={showInNav}
                onChange={setShowInNav}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <h2 className="text-base font-semibold text-neutral-900">
              Dynamic Section Builder
            </h2>
            <p className="text-xs text-neutral-500">
              Add, reorder, toggle, and configure reusable sections stored safely in MongoDB.
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <SectionBuilder sections={sections} onChange={setSections} />
        </CardContent>
      </Card>

      <SeoFields
        value={seo}
        onChange={setSeo}
        previewPath={slug === "home" ? "/" : `/${slug || "your-page"}`}
      />

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={`Page Structure Preview — ${title || "Untitled"}`}
        description={`/${slug === "home" ? "" : slug} · ${sections.filter((s) => s.enabled).length} enabled section(s)`}
        size="xl"
      >
        <div className="space-y-4">
          {sections.filter((s) => s.enabled).length === 0 ? (
            <p className="py-10 text-center text-sm text-neutral-500">
              No enabled sections to preview.
            </p>
          ) : (
            sections
              .filter((s) => s.enabled)
              .map((sec, i) => (
                <div
                  key={sec.id}
                  className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand-primary)]">
                      {i + 1}. {SECTION_TYPE_META[sec.type]?.label || sec.type}
                    </span>
                    <span className="text-[11px] text-neutral-400">
                      Dynamic Component
                    </span>
                  </div>
                  {sec.subheading && (
                    <p className="mt-2 text-xs font-medium uppercase tracking-wide text-neutral-500">
                      {sec.subheading}
                    </p>
                  )}
                  <h3 className="mt-1 text-xl font-bold text-neutral-900">
                    {sec.heading || "(No heading)"}
                  </h3>
                  {sec.type === "text_image" && (
                    <p className="mt-2 text-sm text-neutral-600 line-clamp-3">
                      {sec.data.body}
                    </p>
                  )}
                  {sec.type === "features" && (
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {sec.data.items.map((it, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg bg-white p-3 text-xs border border-neutral-200"
                        >
                          <p className="font-semibold text-neutral-900">{it.title}</p>
                          <p className="text-neutral-500">{it.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  {sec.type === "faq" && (
                    <p className="mt-2 text-xs text-neutral-600">
                      {sec.data.items.length} FAQ item(s) configured.
                    </p>
                  )}
                  {sec.type === "gallery" && (
                    <p className="mt-2 text-xs text-neutral-600">
                      {sec.data.images.length} gallery image(s) in {sec.data.columns || 3}-column grid.
                    </p>
                  )}
                  {(sec.type === "products" ||
                    sec.type === "services" ||
                    sec.type === "testimonials") && (
                    <p className="mt-2 text-xs text-neutral-600">
                      Renders live {sec.type} from MongoDB (limit: {sec.data.limit ?? 6}).
                    </p>
                  )}
                </div>
              ))
          )}
        </div>
      </Modal>
    </div>
  );
}
