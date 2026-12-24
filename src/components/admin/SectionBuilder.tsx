"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { LUCIDE_ICON_OPTIONS, SECTION_TYPE_META } from "@/constants";
import type { PageSection, SectionType } from "@/types";

function createDefaultSection(type: SectionType, order: number): PageSection {
  const id = `sec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const base = { id, order, enabled: true, heading: "", subheading: "" };

  switch (type) {
    case "hero":
      return {
        ...base,
        type: "hero",
        heading: "Crafted for modern digital commerce",
        subheading: "Introduce your brand story with a clear value proposition.",
        data: {
          badge: "",
          primaryCtaText: "Explore Products",
          primaryCtaUrl: "/products",
          secondaryCtaText: "Contact Us",
          secondaryCtaUrl: "/contact",
          image: "",
          imageAlt: "",
          alignment: "left",
        },
      };
    case "text_image":
      return {
        ...base,
        type: "text_image",
        heading: "Built around clarity and craft",
        subheading: "Our Story",
        data: {
          body: "Share your mission, process, or product philosophy here.",
          image: "",
          imageAlt: "",
          imagePosition: "right",
          ctaText: "",
          ctaUrl: "",
          highlights: [],
        },
      };
    case "gallery":
      return {
        ...base,
        type: "gallery",
        heading: "Gallery",
        data: { images: [], columns: 3 },
      };
    case "features":
      return {
        ...base,
        type: "features",
        heading: "Why choose us",
        data: {
          items: [
            {
              icon: "Sparkles",
              title: "Thoughtful Design",
              description: "Focused on clean aesthetics and effortless usability.",
            },
          ],
        },
      };
    case "services":
      return {
        ...base,
        type: "services",
        heading: "Our Services",
        subheading: "Tailored expertise to move your business forward.",
        data: {
          limit: 6,
          showCta: true,
          ctaText: "View all services",
          ctaUrl: "/services",
        },
      };
    case "products":
      return {
        ...base,
        type: "products",
        heading: "Featured Products",
        subheading: "Curated releases managed directly from the catalog.",
        data: {
          limit: 8,
          featuredOnly: false,
          categorySlug: "",
          showCta: true,
          ctaText: "Browse catalog",
          ctaUrl: "/products",
        },
      };
    case "pricing":
      return {
        ...base,
        type: "pricing",
        heading: "Custom CNC Cutting Price List",
        subheading: "3D HDHMR Raw Rates",
        data: {
          materialLabel: "3D HDHMR Raw — Custom CNC Cutting (Per Sq. Ft.)",
          noteTitle: "Custom Color Finish Available (Extra Charge)",
          noteDescription:
            "Prices listed above are for 3D HDHMR Raw finish. Color & painting charges are extra and can be customized to any shade or finish you prefer.",
          whatsappButtonLabel: "Get Quote on WhatsApp",
          showEstimator: true,
          currency: "INR",
          tiers: [
            {
              label: "25 mm",
              price: 1000,
              unit: "sq. ft.",
              badge: "Slim Relief",
              popular: false,
              depthPercent: 30,
              description: "Crisp low-relief 3D carving ideal for sleek accents & mandir backs.",
              highlights: [
                "3D HDHMR Raw material included",
                "Custom size & design supported",
                "Smooth sanded CNC finish",
              ],
            },
            {
              label: "50 mm",
              price: 2000,
              unit: "sq. ft.",
              badge: "Most Popular",
              popular: true,
              depthPercent: 60,
              description: "Rich dimensional depth & bold shadow play for signature CNC pieces.",
              highlights: [
                "3D HDHMR Raw material included",
                "Custom size & design supported",
                "Balanced depth for crisp shadows",
              ],
            },
            {
              label: "100 mm",
              price: 4000,
              unit: "sq. ft.",
              badge: "Deep 3D",
              popular: false,
              depthPercent: 100,
              description: "Sculptural deep architectural carving for premium statement work.",
              highlights: [
                "3D HDHMR Raw material included",
                "Custom size & design supported",
                "Maximum 3D sculptural depth",
              ],
            },
          ],
        },
      };
    case "what_we_do":
      return {
        ...base,
        type: "what_we_do",
        heading: "What We Do at Shreejiva",
        subheading: "About Our Work",
        data: {
          introParagraphs: [
            "Explain clearly in simple language what your business makes, how customization works, and how customers can order.",
          ],
          categories: [
            {
              icon: "Layers",
              title: "Custom CNC & Laser Cutting",
              subtitle: "Made to Measure",
              description:
                "Describe your CNC cutting work, materials, and custom design options.",
              bullets: [
                "3D HDHMR, MDF, Wood & Acrylic cutting",
                "Custom sizes and designs",
              ],
              ctaText: "Explore Products",
              ctaUrl: "/products",
            },
          ],
          processTitle: "How Ordering Works",
          processSubtitle: "Simple 4-step process from idea to doorstep delivery.",
          steps: [
            {
              title: "Share Your Need",
              description: "Pick a product or message your size & design on WhatsApp.",
            },
            {
              title: "Price & Preview",
              description: "Get exact pricing and confirm the design before work begins.",
            },
          ],
          audienceTitle: "Who We Work For",
          audiences: ["Homeowners", "Interior Designers", "Temples & Mandirs"],
          noteHeading: "Have a custom idea or question?",
          noteBody:
            "Message us on WhatsApp and we will explain everything clearly and help you choose the right option.",
          ctaText: "View All Products",
          ctaUrl: "/products",
          showWhatsAppButton: true,
          whatsappButtonLabel: "Ask Us on WhatsApp",
        },
      };
    case "process":
      return {
        ...base,
        type: "process",
        heading: "How Ordering Works — Simple & Clear",
        subheading: "Four easy steps from your idea to safe doorstep delivery.",
        data: {
          steps: [
            {
              title: "Choose or Share",
              description: "Pick a product or message your size & idea on WhatsApp.",
            },
            {
              title: "Confirm Price & Preview",
              description: "Get exact pricing and confirm the design before work begins.",
            },
            {
              title: "Crafted with Care",
              description: "Cut or hand-finished, quality-checked, and colored if requested.",
            },
            {
              title: "Packed & Delivered",
              description: "Packed securely and delivered safely across India.",
            },
          ],
          audienceTitle: "Who We Work For",
          audiences: [
            "Homeowners",
            "Interior Designers",
            "Architects",
            "Temples & Mandirs",
          ],
          noteHeading: "Not sure what size, thickness, or design to pick?",
          noteBody:
            "Message us on WhatsApp in Gujarati, Hindi, or English — we will guide you simply.",
          ctaText: "Browse All Products",
          ctaUrl: "/products",
          showWhatsAppButton: true,
          whatsappButtonLabel: "Ask Us on WhatsApp",
        },
      };
    case "testimonials":
      return {
        ...base,
        type: "testimonials",
        heading: "What our customers say",
        subheading: "Customer Reviews",
        data: { limit: 6, featuredOnly: false },
      };
    case "faq":
      return {
        ...base,
        type: "faq",
        heading: "Frequently Asked Questions",
        data: {
          items: [
            {
              question: "How quickly do you respond to enquiries?",
              answer: "Our team replies within one business day.",
            },
          ],
        },
      };
    case "cta":
      return {
        ...base,
        type: "cta",
        heading: "Ready to start your next project?",
        subheading: "Speak directly with our team about your goals.",
        data: {
          primaryCtaText: "Get in Touch",
          primaryCtaUrl: "/contact",
          secondaryCtaText: "",
          secondaryCtaUrl: "",
          variant: "dark",
        },
      };
    case "contact":
      return {
        ...base,
        type: "contact",
        heading: "Contact Us",
        subheading: "Send an enquiry and it lands directly in your Admin Panel.",
        data: {
          showMapNote: false,
          showDetails: true,
          submitLabel: "Send enquiry",
        },
      };
  }
}

interface SectionBuilderProps {
  sections: PageSection[];
  onChange: (next: PageSection[]) => void;
}

export function SectionBuilder({ sections, onChange }: SectionBuilderProps) {
  const [expandedId, setExpandedId] = React.useState<string | null>(
    sections[0]?.id || null
  );
  const [addType, setAddType] = React.useState<SectionType>("hero");

  const updateSection = (id: string, next: PageSection) => {
    onChange(sections.map((s) => (s.id === id ? next : s)));
  };

  const addSection = () => {
    const sec = createDefaultSection(addType, sections.length);
    onChange([...sections, sec]);
    setExpandedId(sec.id);
  };

  const removeSection = (id: string) => {
    onChange(sections.filter((s) => s.id !== id).map((s, i) => ({ ...s, order: i })));
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChange(copy.map((s, i) => ({ ...s, order: i })));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Select
            label="Add page section"
            value={addType}
            onChange={(e) => setAddType(e.target.value as SectionType)}
          >
            {(Object.keys(SECTION_TYPE_META) as SectionType[]).map((type) => (
              <option key={type} value={type}>
                {SECTION_TYPE_META[type].label} — {SECTION_TYPE_META[type].description}
              </option>
            ))}
          </Select>
        </div>
        <Button onClick={addSection} className="shrink-0">
          <Plus className="h-4 w-4" /> Add Section
        </Button>
      </div>

      {sections.length === 0 ? (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white py-12 text-center text-sm text-neutral-500">
          No sections yet. Choose a section type above and click{" "}
          <span className="font-medium text-neutral-800">Add Section</span>.
        </div>
      ) : (
        <div className="space-y-3">
          {sections.map((section, idx) => {
            const expanded = expandedId === section.id;
            const meta = SECTION_TYPE_META[section.type];

            return (
              <div
                key={section.id}
                className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 bg-neutral-50/70 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setExpandedId(expanded ? null : section.id)}
                    className="flex flex-1 items-center gap-3 text-left min-w-0 cursor-pointer"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--brand-primary)]/10 text-[11px] font-bold text-[var(--brand-primary)]">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-neutral-900">
                        {meta?.label || section.type}
                        {section.heading ? (
                          <span className="ml-2 font-normal text-neutral-500">
                            · {section.heading}
                          </span>
                        ) : null}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        updateSection(section.id, {
                          ...section,
                          enabled: !section.enabled,
                        })
                      }
                      className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-200/70 cursor-pointer"
                      title={section.enabled ? "Disable section" : "Enable section"}
                    >
                      {section.enabled ? (
                        <Eye className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <EyeOff className="h-4 w-4 text-neutral-400" />
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => move(idx, -1)}
                      className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-200/70 disabled:opacity-30 cursor-pointer"
                      title="Move up"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sections.length - 1}
                      onClick={() => move(idx, 1)}
                      className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-200/70 disabled:opacity-30 cursor-pointer"
                      title="Move down"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSection(section.id)}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                      title="Delete section"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : section.id)}
                      className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-200/70 cursor-pointer"
                    >
                      {expanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="space-y-4 border-t border-neutral-100 p-4">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <Input
                        label="Heading"
                        value={section.heading || ""}
                        onChange={(e) =>
                          updateSection(section.id, {
                            ...section,
                            heading: e.target.value,
                          })
                        }
                      />
                      <Input
                        label="Subheading / Eyebrow"
                        value={section.subheading || ""}
                        onChange={(e) =>
                          updateSection(section.id, {
                            ...section,
                            subheading: e.target.value,
                          })
                        }
                      />
                    </div>

                    {section.type === "hero" && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          <Input
                            label="Badge text"
                            value={section.data.badge || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: { ...section.data, badge: e.target.value },
                              })
                            }
                          />
                          <Select
                            label="Alignment"
                            value={section.data.alignment || "left"}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  alignment: e.target.value as "left" | "center",
                                },
                              })
                            }
                          >
                            <option value="left">Left</option>
                            <option value="center">Center</option>
                          </Select>
                          <Input
                            label="Primary CTA Label"
                            value={section.data.primaryCtaText || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  primaryCtaText: e.target.value,
                                },
                              })
                            }
                          />
                          <Input
                            label="Primary CTA URL"
                            value={section.data.primaryCtaUrl || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  primaryCtaUrl: e.target.value,
                                },
                              })
                            }
                          />
                          <Input
                            label="Secondary CTA Label"
                            value={section.data.secondaryCtaText || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  secondaryCtaText: e.target.value,
                                },
                              })
                            }
                          />
                          <Input
                            label="Secondary CTA URL"
                            value={section.data.secondaryCtaUrl || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  secondaryCtaUrl: e.target.value,
                                },
                              })
                            }
                          />
                        </div>
                        <ImageUploadField
                          label="Hero Image"
                          value={section.data.image || ""}
                          onChange={(url) =>
                            updateSection(section.id, {
                              ...section,
                              data: { ...section.data, image: url },
                            })
                          }
                          folder="pages"
                        />
                      </div>
                    )}

                    {section.type === "text_image" && (
                      <div className="space-y-4">
                        <Textarea
                          label="Body Copy"
                          rows={4}
                          value={section.data.body}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              data: { ...section.data, body: e.target.value },
                            })
                          }
                        />
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                          <Select
                            label="Image position"
                            value={section.data.imagePosition || "right"}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  imagePosition: e.target.value as "left" | "right",
                                },
                              })
                            }
                          >
                            <option value="right">Right</option>
                            <option value="left">Left</option>
                          </Select>
                          <Input
                            label="CTA Label"
                            value={section.data.ctaText || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: { ...section.data, ctaText: e.target.value },
                              })
                            }
                          />
                          <Input
                            label="CTA URL"
                            value={section.data.ctaUrl || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: { ...section.data, ctaUrl: e.target.value },
                              })
                            }
                          />
                        </div>
                        <Textarea
                          label="Bullet highlights (one per line)"
                          rows={3}
                          value={(section.data.highlights || []).join("\n")}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              data: {
                                ...section.data,
                                highlights: e.target.value
                                  .split("\n")
                                  .map((l) => l.trim())
                                  .filter(Boolean),
                              },
                            })
                          }
                        />
                        <ImageUploadField
                          label="Section Image"
                          value={section.data.image || ""}
                          onChange={(url) =>
                            updateSection(section.id, {
                              ...section,
                              data: { ...section.data, image: url },
                            })
                          }
                          folder="pages"
                        />
                      </div>
                    )}

                    {section.type === "gallery" && (
                      <div className="space-y-4">
                        <Select
                          label="Columns"
                          value={String(section.data.columns || 3)}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              data: {
                                ...section.data,
                                columns: Number(e.target.value) as 2 | 3 | 4,
                              },
                            })
                          }
                        >
                          <option value="2">2 columns</option>
                          <option value="3">3 columns</option>
                          <option value="4">4 columns</option>
                        </Select>
                        <div className="space-y-3">
                          {section.data.images.map((img, iIdx) => (
                            <div
                              key={iIdx}
                              className="space-y-2 rounded-lg border border-neutral-200 p-3"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-neutral-600">
                                  Image #{iIdx + 1}
                                </span>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-red-600"
                                  onClick={() =>
                                    updateSection(section.id, {
                                      ...section,
                                      data: {
                                        ...section.data,
                                        images: section.data.images.filter(
                                          (_, i) => i !== iIdx
                                        ),
                                      },
                                    })
                                  }
                                >
                                  Remove
                                </Button>
                              </div>
                              <ImageUploadField
                                value={img.url}
                                onChange={(url) => {
                                  const next = [...section.data.images];
                                  next[iIdx] = { ...next[iIdx], url };
                                  updateSection(section.id, {
                                    ...section,
                                    data: { ...section.data, images: next },
                                  });
                                }}
                                folder="gallery"
                              />
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <Input
                                  placeholder="Alt text"
                                  value={img.alt}
                                  onChange={(e) => {
                                    const next = [...section.data.images];
                                    next[iIdx] = {
                                      ...next[iIdx],
                                      alt: e.target.value,
                                    };
                                    updateSection(section.id, {
                                      ...section,
                                      data: { ...section.data, images: next },
                                    });
                                  }}
                                />
                                <Input
                                  placeholder="Caption (optional)"
                                  value={img.caption || ""}
                                  onChange={(e) => {
                                    const next = [...section.data.images];
                                    next[iIdx] = {
                                      ...next[iIdx],
                                      caption: e.target.value,
                                    };
                                    updateSection(section.id, {
                                      ...section,
                                      data: { ...section.data, images: next },
                                    });
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  images: [
                                    ...section.data.images,
                                    { url: "", alt: "", caption: "" },
                                  ],
                                },
                              })
                            }
                          >
                            <Plus className="h-3.5 w-3.5" /> Add Gallery Image
                          </Button>
                        </div>
                      </div>
                    )}

                    {section.type === "features" && (
                      <div className="space-y-3">
                        {section.data.items.map((item, fIdx) => (
                          <div
                            key={fIdx}
                            className="space-y-2 rounded-lg border border-neutral-200 p-3"
                          >
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                              <Select
                                label="Icon"
                                value={item.icon || "Sparkles"}
                                onChange={(e) => {
                                  const next = [...section.data.items];
                                  next[fIdx] = { ...next[fIdx], icon: e.target.value };
                                  updateSection(section.id, {
                                    ...section,
                                    data: { items: next },
                                  });
                                }}
                              >
                                {LUCIDE_ICON_OPTIONS.map((ic) => (
                                  <option key={ic} value={ic}>
                                    {ic}
                                  </option>
                                ))}
                              </Select>
                              <div className="sm:col-span-2">
                                <Input
                                  label="Feature title"
                                  value={item.title}
                                  onChange={(e) => {
                                    const next = [...section.data.items];
                                    next[fIdx] = {
                                      ...next[fIdx],
                                      title: e.target.value,
                                    };
                                    updateSection(section.id, {
                                      ...section,
                                      data: { items: next },
                                    });
                                  }}
                                />
                              </div>
                            </div>
                            <div className="flex items-end gap-2">
                              <div className="flex-1">
                                <Input
                                  label="Description"
                                  value={item.description}
                                  onChange={(e) => {
                                    const next = [...section.data.items];
                                    next[fIdx] = {
                                      ...next[fIdx],
                                      description: e.target.value,
                                    };
                                    updateSection(section.id, {
                                      ...section,
                                      data: { items: next },
                                    });
                                  }}
                                />
                              </div>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="text-red-600"
                                onClick={() =>
                                  updateSection(section.id, {
                                    ...section,
                                    data: {
                                      items: section.data.items.filter(
                                        (_, i) => i !== fIdx
                                      ),
                                    },
                                  })
                                }
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            updateSection(section.id, {
                              ...section,
                              data: {
                                items: [
                                  ...section.data.items,
                                  {
                                    icon: "Sparkles",
                                    title: "New Feature",
                                    description: "",
                                  },
                                ],
                              },
                            })
                          }
                        >
                          <Plus className="h-3.5 w-3.5" /> Add Feature
                        </Button>
                      </div>
                    )}

                    {section.type === "services" && (
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                        <Input
                          label="Max services to show"
                          type="number"
                          min={1}
                          max={24}
                          value={section.data.limit ?? 6}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              data: {
                                ...section.data,
                                limit: Number(e.target.value) || 6,
                              },
                            })
                          }
                        />
                        <Input
                          label="CTA label"
                          value={section.data.ctaText || ""}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              data: { ...section.data, ctaText: e.target.value },
                            })
                          }
                        />
                        <Input
                          label="CTA URL"
                          value={section.data.ctaUrl || "/services"}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              data: { ...section.data, ctaUrl: e.target.value },
                            })
                          }
                        />
                      </div>
                    )}

                    {section.type === "products" && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                          <Input
                            label="Max products"
                            type="number"
                            min={1}
                            max={24}
                            value={section.data.limit ?? 8}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  limit: Number(e.target.value) || 8,
                                },
                              })
                            }
                          />
                          <Input
                            label="Category slug (optional)"
                            value={section.data.categorySlug || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  categorySlug: e.target.value,
                                },
                              })
                            }
                          />
                          <Input
                            label="CTA label"
                            value={section.data.ctaText || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: { ...section.data, ctaText: e.target.value },
                              })
                            }
                          />
                          <Input
                            label="CTA URL"
                            value={section.data.ctaUrl || "/products"}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: { ...section.data, ctaUrl: e.target.value },
                              })
                            }
                          />
                        </div>
                        <Switch
                          label="Featured products only"
                          checked={Boolean(section.data.featuredOnly)}
                          onChange={(checked) =>
                            updateSection(section.id, {
                              ...section,
                              data: { ...section.data, featuredOnly: checked },
                            })
                          }
                        />
                      </div>
                    )}

                    {section.type === "pricing" && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          <Input
                            label="Material / Subtitle label"
                            value={section.data.materialLabel || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  materialLabel: e.target.value,
                                },
                              })
                            }
                          />
                          <Input
                            label="WhatsApp Button Label"
                            value={section.data.whatsappButtonLabel || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  whatsappButtonLabel: e.target.value,
                                },
                              })
                            }
                          />
                          <Input
                            label="Color / Extra Charge Note Title"
                            value={section.data.noteTitle || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  noteTitle: e.target.value,
                                },
                              })
                            }
                          />
                          <div className="flex items-end pb-1">
                            <Switch
                              label="Show Quick Sq. Ft. Calculator"
                              checked={section.data.showEstimator !== false}
                              onChange={(checked) =>
                                updateSection(section.id, {
                                  ...section,
                                  data: {
                                    ...section.data,
                                    showEstimator: checked,
                                  },
                                })
                              }
                            />
                          </div>
                        </div>
                        <Textarea
                          label="Color / Extra Charge Note Description"
                          rows={2}
                          value={section.data.noteDescription || ""}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              data: {
                                ...section.data,
                                noteDescription: e.target.value,
                              },
                            })
                          }
                        />

                        <div className="space-y-3">
                          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                            Thickness / Rate Tiers
                          </p>
                          {(section.data.tiers || []).map((tier, tIdx) => (
                            <div
                              key={tIdx}
                              className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50/40 p-3"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-neutral-700">
                                  Tier #{tIdx + 1}
                                </span>
                                <div className="flex items-center gap-3">
                                  <Switch
                                    label="Highlight (Popular)"
                                    checked={Boolean(tier.popular)}
                                    onChange={(checked) => {
                                      const next = [...section.data.tiers];
                                      next[tIdx] = { ...next[tIdx], popular: checked };
                                      updateSection(section.id, {
                                        ...section,
                                        data: { ...section.data, tiers: next },
                                      });
                                    }}
                                  />
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="text-red-600"
                                    onClick={() =>
                                      updateSection(section.id, {
                                        ...section,
                                        data: {
                                          ...section.data,
                                          tiers: section.data.tiers.filter(
                                            (_, i) => i !== tIdx
                                          ),
                                        },
                                      })
                                    }
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                                <Input
                                  label="Thickness / Label"
                                  value={tier.label}
                                  onChange={(e) => {
                                    const next = [...section.data.tiers];
                                    next[tIdx] = { ...next[tIdx], label: e.target.value };
                                    updateSection(section.id, {
                                      ...section,
                                      data: { ...section.data, tiers: next },
                                    });
                                  }}
                                />
                                <Input
                                  label="Price (INR)"
                                  type="number"
                                  min={0}
                                  value={tier.price}
                                  onChange={(e) => {
                                    const next = [...section.data.tiers];
                                    next[tIdx] = {
                                      ...next[tIdx],
                                      price: Number(e.target.value) || 0,
                                    };
                                    updateSection(section.id, {
                                      ...section,
                                      data: { ...section.data, tiers: next },
                                    });
                                  }}
                                />
                                <Input
                                  label="Unit"
                                  value={tier.unit || "sq. ft."}
                                  onChange={(e) => {
                                    const next = [...section.data.tiers];
                                    next[tIdx] = { ...next[tIdx], unit: e.target.value };
                                    updateSection(section.id, {
                                      ...section,
                                      data: { ...section.data, tiers: next },
                                    });
                                  }}
                                />
                                <Input
                                  label="Badge"
                                  value={tier.badge || ""}
                                  onChange={(e) => {
                                    const next = [...section.data.tiers];
                                    next[tIdx] = { ...next[tIdx], badge: e.target.value };
                                    updateSection(section.id, {
                                      ...section,
                                      data: { ...section.data, tiers: next },
                                    });
                                  }}
                                />
                                <Input
                                  label="Depth Bar %"
                                  type="number"
                                  min={5}
                                  max={100}
                                  value={tier.depthPercent ?? 50}
                                  onChange={(e) => {
                                    const next = [...section.data.tiers];
                                    next[tIdx] = {
                                      ...next[tIdx],
                                      depthPercent: Number(e.target.value) || 50,
                                    };
                                    updateSection(section.id, {
                                      ...section,
                                      data: { ...section.data, tiers: next },
                                    });
                                  }}
                                />
                              </div>
                              <Input
                                label="Short description"
                                value={tier.description || ""}
                                onChange={(e) => {
                                  const next = [...section.data.tiers];
                                  next[tIdx] = {
                                    ...next[tIdx],
                                    description: e.target.value,
                                  };
                                  updateSection(section.id, {
                                    ...section,
                                    data: { ...section.data, tiers: next },
                                  });
                                }}
                              />
                              <Textarea
                                label="Bullet highlights (one per line)"
                                rows={2}
                                value={(tier.highlights || []).join("\n")}
                                onChange={(e) => {
                                  const next = [...section.data.tiers];
                                  next[tIdx] = {
                                    ...next[tIdx],
                                    highlights: e.target.value
                                      .split("\n")
                                      .map((l) => l.trim())
                                      .filter(Boolean),
                                  };
                                  updateSection(section.id, {
                                    ...section,
                                    data: { ...section.data, tiers: next },
                                  });
                                }}
                              />
                            </div>
                          ))}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  tiers: [
                                    ...(section.data.tiers || []),
                                    {
                                      label: "New mm",
                                      price: 1000,
                                      unit: "sq. ft.",
                                      badge: "",
                                      popular: false,
                                      depthPercent: 50,
                                      description: "",
                                      highlights: [],
                                    },
                                  ],
                                },
                              })
                            }
                          >
                            <Plus className="h-3.5 w-3.5" /> Add Rate Tier
                          </Button>
                        </div>
                      </div>
                    )}

                    {section.type === "what_we_do" && (
                      <div className="space-y-5">
                        <Textarea
                          label="Intro Paragraphs (separate paragraphs with a blank line)"
                          rows={4}
                          value={(section.data.introParagraphs || []).join("\n\n")}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              data: {
                                ...section.data,
                                introParagraphs: e.target.value
                                  .split(/\n\s*\n/)
                                  .map((p) => p.trim())
                                  .filter(Boolean),
                              },
                            })
                          }
                        />

                        {/* Work Categories */}
                        <div className="space-y-3">
                          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                            Work Category Cards
                          </p>
                          {(section.data.categories || []).map((cat, cIdx) => (
                            <div
                              key={cIdx}
                              className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50/40 p-3"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold text-neutral-700">
                                  Card #{cIdx + 1}
                                </span>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-red-600"
                                  onClick={() =>
                                    updateSection(section.id, {
                                      ...section,
                                      data: {
                                        ...section.data,
                                        categories: section.data.categories.filter(
                                          (_, i) => i !== cIdx
                                        ),
                                      },
                                    })
                                  }
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                <Select
                                  label="Icon"
                                  value={cat.icon || "Layers"}
                                  onChange={(e) => {
                                    const next = [...section.data.categories];
                                    next[cIdx] = { ...next[cIdx], icon: e.target.value };
                                    updateSection(section.id, {
                                      ...section,
                                      data: { ...section.data, categories: next },
                                    });
                                  }}
                                >
                                  {LUCIDE_ICON_OPTIONS.map((ic) => (
                                    <option key={ic} value={ic}>
                                      {ic}
                                    </option>
                                  ))}
                                </Select>
                                <Input
                                  label="Small Eyebrow"
                                  value={cat.subtitle || ""}
                                  onChange={(e) => {
                                    const next = [...section.data.categories];
                                    next[cIdx] = { ...next[cIdx], subtitle: e.target.value };
                                    updateSection(section.id, {
                                      ...section,
                                      data: { ...section.data, categories: next },
                                    });
                                  }}
                                />
                                <Input
                                  label="Card Title"
                                  value={cat.title}
                                  onChange={(e) => {
                                    const next = [...section.data.categories];
                                    next[cIdx] = { ...next[cIdx], title: e.target.value };
                                    updateSection(section.id, {
                                      ...section,
                                      data: { ...section.data, categories: next },
                                    });
                                  }}
                                />
                              </div>
                              <Textarea
                                label="Description (easy language)"
                                rows={2}
                                value={cat.description}
                                onChange={(e) => {
                                  const next = [...section.data.categories];
                                  next[cIdx] = {
                                    ...next[cIdx],
                                    description: e.target.value,
                                  };
                                  updateSection(section.id, {
                                    ...section,
                                    data: { ...section.data, categories: next },
                                  });
                                }}
                              />
                              <Textarea
                                label="Bullet Points (one per line)"
                                rows={3}
                                value={(cat.bullets || []).join("\n")}
                                onChange={(e) => {
                                  const next = [...section.data.categories];
                                  next[cIdx] = {
                                    ...next[cIdx],
                                    bullets: e.target.value
                                      .split("\n")
                                      .map((l) => l.trim())
                                      .filter(Boolean),
                                  };
                                  updateSection(section.id, {
                                    ...section,
                                    data: { ...section.data, categories: next },
                                  });
                                }}
                              />
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <Input
                                  label="Link Label (optional)"
                                  value={cat.ctaText || ""}
                                  onChange={(e) => {
                                    const next = [...section.data.categories];
                                    next[cIdx] = { ...next[cIdx], ctaText: e.target.value };
                                    updateSection(section.id, {
                                      ...section,
                                      data: { ...section.data, categories: next },
                                    });
                                  }}
                                />
                                <Input
                                  label="Link URL (optional)"
                                  value={cat.ctaUrl || ""}
                                  onChange={(e) => {
                                    const next = [...section.data.categories];
                                    next[cIdx] = { ...next[cIdx], ctaUrl: e.target.value };
                                    updateSection(section.id, {
                                      ...section,
                                      data: { ...section.data, categories: next },
                                    });
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  categories: [
                                    ...(section.data.categories || []),
                                    {
                                      icon: "Layers",
                                      title: "New Work Area",
                                      subtitle: "",
                                      description: "",
                                      bullets: [],
                                      ctaText: "",
                                      ctaUrl: "",
                                    },
                                  ],
                                },
                              })
                            }
                          >
                            <Plus className="h-3.5 w-3.5" /> Add Work Card
                          </Button>
                        </div>

                        {/* Process Steps */}
                        <div className="space-y-3 rounded-lg border border-neutral-200 p-3">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <Input
                              label="Process Heading"
                              value={section.data.processTitle || ""}
                              onChange={(e) =>
                                updateSection(section.id, {
                                  ...section,
                                  data: { ...section.data, processTitle: e.target.value },
                                })
                              }
                            />
                            <Input
                              label="Process Subheading"
                              value={section.data.processSubtitle || ""}
                              onChange={(e) =>
                                updateSection(section.id, {
                                  ...section,
                                  data: {
                                    ...section.data,
                                    processSubtitle: e.target.value,
                                  },
                                })
                              }
                            />
                          </div>
                          {(section.data.steps || []).map((st, sIdx) => (
                            <div key={sIdx} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.6fr_auto] sm:items-end">
                              <Input
                                label={`Step ${sIdx + 1} Title`}
                                value={st.title}
                                onChange={(e) => {
                                  const next = [...(section.data.steps || [])];
                                  next[sIdx] = { ...next[sIdx], title: e.target.value };
                                  updateSection(section.id, {
                                    ...section,
                                    data: { ...section.data, steps: next },
                                  });
                                }}
                              />
                              <Input
                                label="Description"
                                value={st.description}
                                onChange={(e) => {
                                  const next = [...(section.data.steps || [])];
                                  next[sIdx] = {
                                    ...next[sIdx],
                                    description: e.target.value,
                                  };
                                  updateSection(section.id, {
                                    ...section,
                                    data: { ...section.data, steps: next },
                                  });
                                }}
                              />
                              <Button
                                size="icon"
                                variant="ghost"
                                className="text-red-600"
                                onClick={() =>
                                  updateSection(section.id, {
                                    ...section,
                                    data: {
                                      ...section.data,
                                      steps: (section.data.steps || []).filter(
                                        (_, i) => i !== sIdx
                                      ),
                                    },
                                  })
                                }
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  steps: [
                                    ...(section.data.steps || []),
                                    { title: "New Step", description: "" },
                                  ],
                                },
                              })
                            }
                          >
                            <Plus className="h-3.5 w-3.5" /> Add Step
                          </Button>
                        </div>

                        {/* Audiences + Closing Note + CTAs */}
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <Input
                            label="Audience Heading"
                            value={section.data.audienceTitle || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: { ...section.data, audienceTitle: e.target.value },
                              })
                            }
                          />
                          <Input
                            label="Audience Tags (comma-separated)"
                            value={(section.data.audiences || []).join(", ")}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  audiences: e.target.value
                                    .split(",")
                                    .map((x) => x.trim())
                                    .filter(Boolean),
                                },
                              })
                            }
                          />
                          <Input
                            label="Bottom Note Heading"
                            value={section.data.noteHeading || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: { ...section.data, noteHeading: e.target.value },
                              })
                            }
                          />
                          <Input
                            label="Bottom Note Text"
                            value={section.data.noteBody || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: { ...section.data, noteBody: e.target.value },
                              })
                            }
                          />
                          <Input
                            label="Secondary Button Text"
                            value={section.data.ctaText || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: { ...section.data, ctaText: e.target.value },
                              })
                            }
                          />
                          <Input
                            label="Secondary Button URL"
                            value={section.data.ctaUrl || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: { ...section.data, ctaUrl: e.target.value },
                              })
                            }
                          />
                          <Input
                            label="WhatsApp Button Text"
                            value={section.data.whatsappButtonLabel || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  whatsappButtonLabel: e.target.value,
                                },
                              })
                            }
                          />
                          <div className="flex items-end pb-1">
                            <Switch
                              label="Show WhatsApp Button"
                              checked={section.data.showWhatsAppButton !== false}
                              onChange={(checked) =>
                                updateSection(section.id, {
                                  ...section,
                                  data: {
                                    ...section.data,
                                    showWhatsAppButton: checked,
                                  },
                                })
                              }
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {section.type === "process" && (
                      <div className="space-y-4">
                        <div className="space-y-3 rounded-lg border border-neutral-200 p-3">
                          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                            Ordering Steps
                          </p>
                          {(section.data.steps || []).map((st, sIdx) => (
                            <div
                              key={sIdx}
                              className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1.6fr_auto] sm:items-end"
                            >
                              <Input
                                label={`Step ${sIdx + 1} Title`}
                                value={st.title}
                                onChange={(e) => {
                                  const next = [...(section.data.steps || [])];
                                  next[sIdx] = { ...next[sIdx], title: e.target.value };
                                  updateSection(section.id, {
                                    ...section,
                                    data: { ...section.data, steps: next },
                                  });
                                }}
                              />
                              <Input
                                label="Description"
                                value={st.description}
                                onChange={(e) => {
                                  const next = [...(section.data.steps || [])];
                                  next[sIdx] = {
                                    ...next[sIdx],
                                    description: e.target.value,
                                  };
                                  updateSection(section.id, {
                                    ...section,
                                    data: { ...section.data, steps: next },
                                  });
                                }}
                              />
                              <Button
                                size="icon"
                                variant="ghost"
                                className="text-red-600"
                                onClick={() =>
                                  updateSection(section.id, {
                                    ...section,
                                    data: {
                                      ...section.data,
                                      steps: (section.data.steps || []).filter(
                                        (_, i) => i !== sIdx
                                      ),
                                    },
                                  })
                                }
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  steps: [
                                    ...(section.data.steps || []),
                                    { title: "New Step", description: "" },
                                  ],
                                },
                              })
                            }
                          >
                            <Plus className="h-3.5 w-3.5" /> Add Step
                          </Button>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <Input
                            label="Audience Heading"
                            value={section.data.audienceTitle || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: { ...section.data, audienceTitle: e.target.value },
                              })
                            }
                          />
                          <Input
                            label="Audience Tags (comma-separated)"
                            value={(section.data.audiences || []).join(", ")}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  audiences: e.target.value
                                    .split(",")
                                    .map((x) => x.trim())
                                    .filter(Boolean),
                                },
                              })
                            }
                          />
                          <Input
                            label="Bottom Note Heading"
                            value={section.data.noteHeading || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: { ...section.data, noteHeading: e.target.value },
                              })
                            }
                          />
                          <Input
                            label="Bottom Note Text"
                            value={section.data.noteBody || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: { ...section.data, noteBody: e.target.value },
                              })
                            }
                          />
                          <Input
                            label="Secondary Button Text"
                            value={section.data.ctaText || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: { ...section.data, ctaText: e.target.value },
                              })
                            }
                          />
                          <Input
                            label="Secondary Button URL"
                            value={section.data.ctaUrl || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: { ...section.data, ctaUrl: e.target.value },
                              })
                            }
                          />
                          <Input
                            label="WhatsApp Button Text"
                            value={section.data.whatsappButtonLabel || ""}
                            onChange={(e) =>
                              updateSection(section.id, {
                                ...section,
                                data: {
                                  ...section.data,
                                  whatsappButtonLabel: e.target.value,
                                },
                              })
                            }
                          />
                          <div className="flex items-end pb-1">
                            <Switch
                              label="Show WhatsApp Button"
                              checked={section.data.showWhatsAppButton !== false}
                              onChange={(checked) =>
                                updateSection(section.id, {
                                  ...section,
                                  data: {
                                    ...section.data,
                                    showWhatsAppButton: checked,
                                  },
                                })
                              }
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {section.type === "testimonials" && (
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 items-end">
                        <Input
                          label="Max testimonials"
                          type="number"
                          min={1}
                          max={12}
                          value={section.data.limit ?? 6}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              data: {
                                ...section.data,
                                limit: Number(e.target.value) || 6,
                              },
                            })
                          }
                        />
                        <Switch
                          label="Featured only"
                          checked={Boolean(section.data.featuredOnly)}
                          onChange={(checked) =>
                            updateSection(section.id, {
                              ...section,
                              data: { ...section.data, featuredOnly: checked },
                            })
                          }
                        />
                      </div>
                    )}

                    {section.type === "faq" && (
                      <div className="space-y-3">
                        {section.data.items.map((item, qIdx) => (
                          <div
                            key={qIdx}
                            className="space-y-2 rounded-lg border border-neutral-200 p-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <Input
                                label={`Question ${qIdx + 1}`}
                                value={item.question}
                                onChange={(e) => {
                                  const next = [...section.data.items];
                                  next[qIdx] = {
                                    ...next[qIdx],
                                    question: e.target.value,
                                  };
                                  updateSection(section.id, {
                                    ...section,
                                    data: { items: next },
                                  });
                                }}
                              />
                              <Button
                                size="sm"
                                variant="ghost"
                                className="mt-6 text-red-600"
                                onClick={() =>
                                  updateSection(section.id, {
                                    ...section,
                                    data: {
                                      items: section.data.items.filter(
                                        (_, i) => i !== qIdx
                                      ),
                                    },
                                  })
                                }
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                            <Textarea
                              label="Answer"
                              rows={2}
                              value={item.answer}
                              onChange={(e) => {
                                const next = [...section.data.items];
                                next[qIdx] = {
                                  ...next[qIdx],
                                  answer: e.target.value,
                                };
                                updateSection(section.id, {
                                  ...section,
                                  data: { items: next },
                                });
                              }}
                            />
                          </div>
                        ))}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            updateSection(section.id, {
                              ...section,
                              data: {
                                items: [
                                  ...section.data.items,
                                  { question: "New question?", answer: "" },
                                ],
                              },
                            })
                          }
                        >
                          <Plus className="h-3.5 w-3.5" /> Add FAQ
                        </Button>
                      </div>
                    )}

                    {section.type === "cta" && (
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <Input
                          label="Primary CTA text"
                          value={section.data.primaryCtaText}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              data: {
                                ...section.data,
                                primaryCtaText: e.target.value,
                              },
                            })
                          }
                        />
                        <Input
                          label="Primary CTA URL"
                          value={section.data.primaryCtaUrl}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              data: {
                                ...section.data,
                                primaryCtaUrl: e.target.value,
                              },
                            })
                          }
                        />
                        <Input
                          label="Secondary CTA text"
                          value={section.data.secondaryCtaText || ""}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              data: {
                                ...section.data,
                                secondaryCtaText: e.target.value,
                              },
                            })
                          }
                        />
                        <Input
                          label="Secondary CTA URL"
                          value={section.data.secondaryCtaUrl || ""}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              data: {
                                ...section.data,
                                secondaryCtaUrl: e.target.value,
                              },
                            })
                          }
                        />
                        <Select
                          label="Style variant"
                          value={section.data.variant || "dark"}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              data: {
                                ...section.data,
                                variant: e.target.value as "dark" | "accent" | "light",
                              },
                            })
                          }
                        >
                          <option value="dark">Dark surface</option>
                          <option value="accent">Brand primary</option>
                          <option value="light">Soft light</option>
                        </Select>
                      </div>
                    )}

                    {section.type === "contact" && (
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 items-end">
                        <Input
                          label="Submit button label"
                          value={section.data.submitLabel || "Send enquiry"}
                          onChange={(e) =>
                            updateSection(section.id, {
                              ...section,
                              data: {
                                ...section.data,
                                submitLabel: e.target.value,
                              },
                            })
                          }
                        />
                        <Switch
                          label="Show contact details column"
                          checked={section.data.showDetails !== false}
                          onChange={(checked) =>
                            updateSection(section.id, {
                              ...section,
                              data: { ...section.data, showDetails: checked },
                            })
                          }
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
