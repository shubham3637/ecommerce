"use client";

import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Switch } from "@/components/ui/Switch";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import type { SeoMeta } from "@/types";

interface SeoFieldsProps {
  value: SeoMeta;
  onChange: (next: SeoMeta) => void;
  previewPath?: string;
}

export function SeoFields({ value, onChange, previewPath = "/your-page" }: SeoFieldsProps) {
  const seo = value || {};
  const keywordsStr = Array.isArray(seo.keywords) ? seo.keywords.join(", ") : "";
  const titleLen = (seo.title || "").length;
  const descLen = (seo.description || "").length;

  return (
    <div className="space-y-5 rounded-xl border border-neutral-200 bg-neutral-50/50 p-5">
      <div>
        <h4 className="text-sm font-semibold text-neutral-900">
          SEO, Open Graph &amp; Indexing
        </h4>
        <p className="text-xs text-neutral-500">
          Controls Google search snippets, canonical URLs, social sharing previews, and sitemap inclusion.
        </p>
      </div>

      {/* Live Google SERP Preview */}
      <div className="rounded-xl border border-neutral-200 bg-white p-4">
        <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
          Google Search Preview
        </p>
        <p className="truncate text-xs text-emerald-700">{previewPath}</p>
        <p className="mt-0.5 truncate text-base font-medium text-[#1a0dab]">
          {seo.title || "Page Title — Shown in Search Results"}
        </p>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-600">
          {seo.description ||
            "Add a clear 140–160 character meta description to improve click-through rate in Google Search."}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          label={`SEO Title (${titleLen}/60 recommended)`}
          value={seo.title || ""}
          onChange={(e) => onChange({ ...seo, title: e.target.value })}
          placeholder="Concise page title (50–60 chars)"
        />
        <Input
          label="Canonical URL (optional)"
          value={seo.canonicalUrl || ""}
          onChange={(e) => onChange({ ...seo, canonicalUrl: e.target.value })}
          placeholder="https://yourdomain.in/path"
        />
      </div>
      <Textarea
        label={`Meta Description (${descLen}/160 recommended)`}
        rows={2}
        value={seo.description || ""}
        onChange={(e) => onChange({ ...seo, description: e.target.value })}
        placeholder="Compelling summary shown in search results (140–160 chars)"
      />
      <Input
        label="Keywords (comma separated)"
        value={keywordsStr}
        onChange={(e) =>
          onChange({
            ...seo,
            keywords: e.target.value
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
          })
        }
        placeholder="buy furniture india, modern decor, studio services"
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Input
          label="Open Graph Title (optional override)"
          value={seo.ogTitle || ""}
          onChange={(e) => onChange({ ...seo, ogTitle: e.target.value })}
          placeholder="Used when shared on WhatsApp, Facebook, LinkedIn"
        />
        <Input
          label="Open Graph Description (optional override)"
          value={seo.ogDescription || ""}
          onChange={(e) => onChange({ ...seo, ogDescription: e.target.value })}
          placeholder="Short social share summary"
        />
      </div>

      <ImageUploadField
        label="Open Graph Share Image (1200×630 recommended)"
        value={seo.ogImage || ""}
        onChange={(url) => onChange({ ...seo, ogImage: url })}
        folder="seo"
      />

      <div className="grid grid-cols-1 gap-4 rounded-lg border border-neutral-200 bg-white p-4 sm:grid-cols-2">
        <Switch
          label="Allow search indexing (index)"
          description="Turn off to add noindex and exclude from XML sitemaps."
          checked={seo.robotsIndex !== false}
          onChange={(checked) => onChange({ ...seo, robotsIndex: checked })}
        />
        <Switch
          label="Follow links on page (follow)"
          description="Allow crawlers to follow outbound & internal links."
          checked={seo.robotsFollow !== false}
          onChange={(checked) => onChange({ ...seo, robotsFollow: checked })}
        />
      </div>
    </div>
  );
}
