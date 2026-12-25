"use client";

import * as React from "react";
import { ExternalLink, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Switch } from "@/components/ui/Switch";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { SeoFields } from "@/components/admin/SeoFields";
import { TableSkeleton } from "@/components/common/LoadingSkeleton";
import { apiFetch } from "@/hooks/useAdminApi";
import type { NavLinkItem, WebsiteSettingsDTO } from "@/types";

const defaultSettings: WebsiteSettingsDTO = {
  siteName: "",
  tagline: "",
  logo: "",
  favicon: "",
  contactEmail: "",
  contactPhone: "",
  address: "",
  businessHours: "",
  socialLinks: {
    facebook: "",
    instagram: "",
    twitter: "",
    linkedin: "",
    youtube: "",
    github: "",
  },
  headerNav: [],
  headerCtaText: "",
  headerCtaUrl: "",
  footerDescription: "",
  footerLinks: [],
  copyrightText: "",
  themeColors: {
    primary: "#1b4332",
    secondary: "#111315",
    accent: "#b45309",
    background: "#faf9f7",
    foreground: "#111315",
  },
  seoDefaults: {
    title: "",
    description: "",
    keywords: [],
    ogImage: "",
    ogTitle: "",
    ogDescription: "",
    canonicalUrl: "",
    robotsIndex: true,
    robotsFollow: true,
  },
  verification: {
    google: "",
    bing: "",
    yandex: "",
    googleAnalyticsId: "",
    googleTagManagerId: "",
    twitterHandle: "",
  },
  features: {
    showServices: false,
    showBlogs: false,
    showFloatingInstagram: true,
    showFloatingCall: true,
  },
  whatsapp: {
    enabled: true,
    phoneNumber: "",
    buttonLabel: "Inquire on WhatsApp",
    defaultMessage: "Hello {{siteName}}, I would like to inquire about your products.",
    productMessageTemplate:
      "Hello {{siteName}}, I am interested in *{{productName}}* ({{price}}).\nSKU: {{sku}}\nLink: {{productUrl}}\nPlease share availability and details.",
    showFloatingButton: true,
  },
  analyticsEnabled: true,
};

export function SettingsManager() {
  const [form, setForm] = React.useState<WebsiteSettingsDTO>(defaultSettings);
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    apiFetch<WebsiteSettingsDTO | null>("/api/settings").then((res) => {
      if (res.success && res.data) {
        setForm({
          ...defaultSettings,
          ...res.data,
          socialLinks: {
            ...defaultSettings.socialLinks,
            ...(res.data.socialLinks || {}),
          },
          themeColors: {
            ...defaultSettings.themeColors,
            ...(res.data.themeColors || {}),
          },
          seoDefaults: {
            ...defaultSettings.seoDefaults,
            ...(res.data.seoDefaults || {}),
          },
          verification: {
            ...defaultSettings.verification,
            ...(res.data.verification || {}),
          },
          features: {
            ...defaultSettings.features,
            ...(res.data.features || {}),
          },
          whatsapp: {
            ...defaultSettings.whatsapp,
            ...(res.data.whatsapp || {}),
          },
        });
      }
      setLoading(false);
    });
  }, []);

  const save = async () => {
    if (!form.siteName.trim()) {
      toast.error("Website name is required.");
      return;
    }
    setSaving(true);
    const res = await apiFetch<WebsiteSettingsDTO>("/api/settings", {
      method: "PUT",
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (!res.success) {
      toast.error(res.error || "Failed to save settings");
      return;
    }
    if (res.data) {
      setForm((prev) => ({
        ...prev,
        ...res.data,
        socialLinks: { ...prev.socialLinks, ...(res.data?.socialLinks || {}) },
        themeColors: { ...prev.themeColors, ...(res.data?.themeColors || {}) },
        seoDefaults: { ...prev.seoDefaults, ...(res.data?.seoDefaults || {}) },
        verification: { ...prev.verification, ...(res.data?.verification || {}) },
        features: { ...prev.features, ...(res.data?.features || {}) },
        whatsapp: { ...prev.whatsapp, ...(res.data?.whatsapp || {}) },
      }));
    }
    toast.success("Website settings saved and live!");
  };

  const updateNavList = (
    key: "headerNav" | "footerLinks",
    next: NavLinkItem[]
  ) => setForm({ ...form, [key]: next });

  if (loading) return <TableSkeleton rows={8} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
            Website Settings
          </h1>
          <p className="text-sm text-neutral-500">
            Control brand identity, theme palette, contact info, navigation, and SEO defaults.
          </p>
        </div>
        <Button loading={saving} onClick={save}>
          <Save className="h-4 w-4" /> Save Settings
        </Button>
      </div>

      {/* Brand */}
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-neutral-900">
            Brand Identity
          </h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Website Name"
              required
              value={form.siteName}
              onChange={(e) => setForm({ ...form, siteName: e.target.value })}
            />
            <Input
              label="Tagline"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
          <ImageUploadField
            label="Logo"
            value={form.logo}
            onChange={(url) => setForm({ ...form, logo: url })}
            folder="brand"
          />
          <ImageUploadField
            label="Favicon"
            value={form.favicon}
            onChange={(url) => setForm({ ...form, favicon: url })}
            folder="brand"
          />
          <Switch
            label="Enable privacy-friendly analytics tracking"
            description="Tracks anonymized daily visitor counts and page views in MongoDB for the Dashboard."
            checked={form.analyticsEnabled}
            onChange={(checked) =>
              setForm({ ...form, analyticsEnabled: checked })
            }
          />
        </CardContent>
      </Card>

      {/* Module Visibility */}
      <Card>
        <CardHeader>
          <div>
            <h2 className="text-base font-semibold text-neutral-900">
              Website Modules Visibility
            </h2>
            <p className="text-xs text-neutral-500">
              Show or hide entire sections across navigation, homepage, public URLs, and XML sitemaps without deleting your data.
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Switch
            label="Show Services section & pages"
            description="Controls header/footer links, homepage Services block, /services pages, and /sitemaps/services.xml."
            checked={form.features.showServices}
            onChange={(checked) =>
              setForm({
                ...form,
                features: { ...form.features, showServices: checked },
              })
            }
          />
          <Switch
            label="Show Blog section & pages"
            description="Controls header/footer links, /blog pages, blog categories, and /sitemaps/blogs.xml."
            checked={form.features.showBlogs}
            onChange={(checked) =>
              setForm({
                ...form,
                features: { ...form.features, showBlogs: checked },
              })
            }
          />
        </CardContent>
      </Card>

      {/* WhatsApp Direct Inquiry */}
      <Card>
        <CardHeader>
          <div>
            <h2 className="text-base font-semibold text-neutral-900">
              WhatsApp Direct Inquiry
            </h2>
            <p className="text-xs text-neutral-500">
              Let customers redirect straight to WhatsApp with dynamic, product-specific pre-filled messages.
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Switch
              label="Enable WhatsApp Inquiry Buttons"
              description="Shows WhatsApp buttons on products & contact."
              checked={form.whatsapp.enabled}
              onChange={(checked) =>
                setForm({
                  ...form,
                  whatsapp: { ...form.whatsapp, enabled: checked },
                })
              }
            />
            <Switch
              label="Show Floating WhatsApp Button"
              description="Displays animated WhatsApp icon at bottom-right."
              checked={form.whatsapp.showFloatingButton}
              onChange={(checked) =>
                setForm({
                  ...form,
                  whatsapp: { ...form.whatsapp, showFloatingButton: checked },
                })
              }
            />
            <Switch
              label="Show Floating Instagram Button"
              description="Uses Instagram URL from Contact & Social Links below."
              checked={form.features.showFloatingInstagram}
              onChange={(checked) =>
                setForm({
                  ...form,
                  features: {
                    ...form.features,
                    showFloatingInstagram: checked,
                  },
                })
              }
            />
            <Switch
              label="Show Floating Call Button"
              description="Uses Contact Phone (or WhatsApp number) for direct calls."
              checked={form.features.showFloatingCall !== false}
              onChange={(checked) =>
                setForm({
                  ...form,
                  features: {
                    ...form.features,
                    showFloatingCall: checked,
                  },
                })
              }
            />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="WhatsApp Number (with country code)"
              value={form.whatsapp.phoneNumber}
              onChange={(e) =>
                setForm({
                  ...form,
                  whatsapp: { ...form.whatsapp, phoneNumber: e.target.value },
                })
              }
              placeholder="e.g., 919586000395 or +91 95860 00395"
              hint="10-digit Indian numbers automatically get country code 91."
            />
            <Input
              label="Button Label"
              value={form.whatsapp.buttonLabel}
              onChange={(e) =>
                setForm({
                  ...form,
                  whatsapp: { ...form.whatsapp, buttonLabel: e.target.value },
                })
              }
              placeholder="Inquire on WhatsApp"
            />
          </div>
          <Textarea
            label="General Inquiry Message Template"
            rows={2}
            value={form.whatsapp.defaultMessage}
            onChange={(e) =>
              setForm({
                ...form,
                whatsapp: { ...form.whatsapp, defaultMessage: e.target.value },
              })
            }
            hint="Available placeholder: {{siteName}}"
          />
          <Textarea
            label="Product-Wise Inquiry Message Template"
            rows={4}
            value={form.whatsapp.productMessageTemplate}
            onChange={(e) =>
              setForm({
                ...form,
                whatsapp: {
                  ...form.whatsapp,
                  productMessageTemplate: e.target.value,
                },
              })
            }
            hint="Placeholders: {{siteName}}, {{productName}} (auto-includes selected size), {{size}}, {{price}}, {{sku}}, {{productUrl}}"
          />
        </CardContent>
      </Card>

      {/* Theme */}
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-neutral-900">
            Theme Colors
          </h2>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {(
            [
              ["primary", "Primary Brand"],
              ["secondary", "Secondary Dark"],
              ["accent", "Accent Highlight"],
              ["background", "Page Background"],
              ["foreground", "Body Ink"],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="space-y-1.5">
              <label className="block text-xs font-medium text-neutral-700">
                {label}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={form.themeColors[key]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      themeColors: {
                        ...form.themeColors,
                        [key]: e.target.value,
                      },
                    })
                  }
                  className="h-10 w-12 cursor-pointer rounded-lg border border-neutral-300 bg-white p-0.5"
                />
                <input
                  type="text"
                  value={form.themeColors[key]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      themeColors: {
                        ...form.themeColors,
                        [key]: e.target.value,
                      },
                    })
                  }
                  className="h-10 w-full rounded-lg border border-neutral-300 px-2.5 text-xs font-mono"
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Contact & Social */}
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-neutral-900">
            Contact & Social Links
          </h2>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Contact Email"
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            />
            <Input
              label="Phone Number"
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
            />
            <Input
              label="Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
            <Input
              label="Business Hours"
              value={form.businessHours}
              onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {(
              [
                "instagram",
                "facebook",
                "twitter",
                "linkedin",
                "youtube",
                "github",
              ] as const
            ).map((network) => (
              <Input
                key={network}
                label={network.charAt(0).toUpperCase() + network.slice(1)}
                placeholder={`https://${network}.com/...`}
                value={form.socialLinks[network] || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: {
                      ...form.socialLinks,
                      [network]: e.target.value,
                    },
                  })
                }
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Header & Footer */}
      <Card>
        <CardHeader>
          <h2 className="text-base font-semibold text-neutral-900">
            Header & Footer Settings
          </h2>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Header CTA Label"
              value={form.headerCtaText}
              onChange={(e) => setForm({ ...form, headerCtaText: e.target.value })}
            />
            <Input
              label="Header CTA URL"
              value={form.headerCtaUrl}
              onChange={(e) => setForm({ ...form, headerCtaUrl: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-neutral-800">
                Header Navigation Links
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  updateNavList("headerNav", [
                    ...form.headerNav,
                    { label: "", href: "/" },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" /> Add Link
              </Button>
            </div>
            {form.headerNav.map((link, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]"
              >
                <Input
                  placeholder="Label"
                  value={link.label}
                  onChange={(e) => {
                    const next = [...form.headerNav];
                    next[idx] = { ...next[idx], label: e.target.value };
                    updateNavList("headerNav", next);
                  }}
                />
                <Input
                  placeholder="/path or https://..."
                  value={link.href}
                  onChange={(e) => {
                    const next = [...form.headerNav];
                    next[idx] = { ...next[idx], href: e.target.value };
                    updateNavList("headerNav", next);
                  }}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-red-500"
                  onClick={() =>
                    updateNavList(
                      "headerNav",
                      form.headerNav.filter((_, i) => i !== idx)
                    )
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <Textarea
            label="Footer Description"
            rows={2}
            value={form.footerDescription}
            onChange={(e) =>
              setForm({ ...form, footerDescription: e.target.value })
            }
          />
          <Input
            label="Copyright Text"
            value={form.copyrightText}
            onChange={(e) => setForm({ ...form, copyrightText: e.target.value })}
            placeholder="© 2026 Your Brand. All rights reserved."
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-neutral-800">
                Footer Links
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  updateNavList("footerLinks", [
                    ...form.footerLinks,
                    { label: "", href: "/" },
                  ])
                }
              >
                <Plus className="h-3.5 w-3.5" /> Add Link
              </Button>
            </div>
            {form.footerLinks.map((link, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]"
              >
                <Input
                  placeholder="Label"
                  value={link.label}
                  onChange={(e) => {
                    const next = [...form.footerLinks];
                    next[idx] = { ...next[idx], label: e.target.value };
                    updateNavList("footerLinks", next);
                  }}
                />
                <Input
                  placeholder="/path"
                  value={link.href}
                  onChange={(e) => {
                    const next = [...form.footerLinks];
                    next[idx] = { ...next[idx], href: e.target.value };
                    updateNavList("footerLinks", next);
                  }}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-red-500"
                  onClick={() =>
                    updateNavList(
                      "footerLinks",
                      form.footerLinks.filter((_, i) => i !== idx)
                    )
                  }
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <SeoFields
        value={form.seoDefaults}
        onChange={(seoDefaults) => setForm({ ...form, seoDefaults })}
        previewPath="/"
      />

      {/* Search Engine Verification & Dynamic Sitemaps */}
      <Card>
        <CardHeader>
          <div>
            <h2 className="text-base font-semibold text-neutral-900">
              Google Search Console, Analytics &amp; Sitemaps
            </h2>
            <p className="text-xs text-neutral-500">
              Verify site ownership in Google/Bing, attach GA4/GTM, and submit live XML sitemaps.
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Google Site Verification Code"
              value={form.verification.google || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  verification: { ...form.verification, google: e.target.value },
                })
              }
              placeholder="Paste the content value from google-site-verification meta tag"
            />
            <Input
              label="Bing Webmaster Verification (msvalidate.01)"
              value={form.verification.bing || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  verification: { ...form.verification, bing: e.target.value },
                })
              }
              placeholder="Bing meta verification code"
            />
            <Input
              label="Yandex Verification (optional)"
              value={form.verification.yandex || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  verification: { ...form.verification, yandex: e.target.value },
                })
              }
            />
            <Input
              label="Twitter / X Handle"
              value={form.verification.twitterHandle || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  verification: {
                    ...form.verification,
                    twitterHandle: e.target.value,
                  },
                })
              }
              placeholder="@yourbrand"
            />
            <Input
              label="Google Analytics 4 Measurement ID"
              value={form.verification.googleAnalyticsId || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  verification: {
                    ...form.verification,
                    googleAnalyticsId: e.target.value,
                  },
                })
              }
              placeholder="G-XXXXXXXXXX"
            />
            <Input
              label="Google Tag Manager Container ID"
              value={form.verification.googleTagManagerId || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  verification: {
                    ...form.verification,
                    googleTagManagerId: e.target.value,
                  },
                })
              }
              placeholder="GTM-XXXXXXX"
            />
          </div>

          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-600">
              Live Dynamic SEO Endpoints (Submit /sitemap.xml to Google Search Console)
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Sitemap Index", "/sitemap.xml"],
                ["Products Sitemap", "/sitemaps/products.xml"],
                ["Pages Sitemap", "/sitemaps/pages.xml"],
                ["Services Sitemap", "/sitemaps/services.xml"],
                ["Blogs Sitemap", "/sitemaps/blogs.xml"],
                ["Categories Sitemap", "/sitemaps/categories.xml"],
                ["Robots.txt", "/robots.txt"],
                ["Web Manifest", "/manifest.webmanifest"],
              ].map(([label, href]) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-800 transition hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]"
                >
                  <span className="truncate">{label}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-60" />
                </a>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
