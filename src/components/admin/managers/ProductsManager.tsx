"use client";

import * as React from "react";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  GripVertical,
  Package,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { Modal } from "@/components/admin/Modal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Pagination } from "@/components/admin/Pagination";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { SeoFields } from "@/components/admin/SeoFields";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { TableSkeleton } from "@/components/common/LoadingSkeleton";
import { SafeImage } from "@/components/website/SafeImage";
import { apiFetch } from "@/hooks/useAdminApi";
import { useDebounce } from "@/hooks/useDebounce";
import { formatCurrency, getProductPriceRange } from "@/lib/utils/format";
import { slugify } from "@/lib/utils/slug";
import { DEFAULT_CURRENCY } from "@/constants";
import type { PaginationMeta, PublishStatus, SeoMeta } from "@/types";

interface CategoryOption {
  _id: string;
  name: string;
}

interface VariantFormRow {
  label: string;
  price: number | string;
  compareAtPrice: number | string;
  sku: string;
}

interface ProductRow {
  _id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  currency: string;
  stock: number;
  category: CategoryOption | null;
  images: { url: string; alt: string }[];
  specifications: { label: string; value: string }[];
  variants?: {
    label: string;
    price: number;
    compareAtPrice: number | null;
    stock: number;
    sku: string;
  }[];
  featured: boolean;
  whatsappMessage?: string;
  status: PublishStatus;
  seo: SeoMeta;
}

const emptyForm = {
  name: "",
  slug: "",
  sku: "",
  shortDescription: "",
  description: "",
  price: 0,
  compareAtPrice: "" as string | number,
  currency: DEFAULT_CURRENCY,
  stock: 0,
  category: "",
  images: [] as { url: string; alt: string }[],
  specifications: [] as { label: string; value: string }[],
  variants: [] as VariantFormRow[],
  featured: false,
  whatsappMessage: "",
  status: "draft" as PublishStatus,
  seo: { title: "", description: "", keywords: [], ogImage: "", canonicalUrl: "" } as SeoMeta,
};

export function ProductsManager() {
  const [items, setItems] = React.useState<ProductRow[]>([]);
  const [categories, setCategories] = React.useState<CategoryOption[]>([]);
  const [pagination, setPagination] = React.useState<PaginationMeta | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ProductRow | null>(null);
  const [copiedFromName, setCopiedFromName] = React.useState<string | null>(null);
  const [form, setForm] = React.useState(emptyForm);
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<ProductRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [dragImageIdx, setDragImageIdx] = React.useState<number | null>(null);
  const [dragOverImageIdx, setDragOverImageIdx] = React.useState<number | null>(null);
  const debounced = useDebounce(search, 250);

  const moveImage = (fromIdx: number, toIdx: number) => {
    setForm((prev) => {
      if (
        fromIdx === toIdx ||
        fromIdx < 0 ||
        toIdx < 0 ||
        fromIdx >= prev.images.length ||
        toIdx >= prev.images.length
      ) {
        return prev;
      }
      const next = [...prev.images];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return { ...prev, images: next };
    });
  };

  const load = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      scope: "admin",
      page: String(page),
      limit: "12",
    });
    if (debounced) params.set("search", debounced);
    if (statusFilter !== "all") params.set("status", statusFilter);

    const [prodRes, catRes] = await Promise.all([
      apiFetch<ProductRow[]>(`/api/products?${params.toString()}`),
      apiFetch<CategoryOption[]>("/api/categories?scope=admin&type=product"),
    ]);
    if (prodRes.success && prodRes.data) {
      setItems(prodRes.data);
      setPagination(prodRes.pagination || null);
    } else toast.error(prodRes.error || "Failed to load products");
    if (catRes.success && catRes.data) setCategories(catRes.data);
    setLoading(false);
  }, [page, debounced, statusFilter]);

  React.useEffect(() => {
    const id = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(id);
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setCopiedFromName(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openDuplicate = (row: ProductRow) => {
    setEditing(null);
    setCopiedFromName(row.name);
    setForm({
      name: `${row.name} (Copy)`,
      slug: `${row.slug}-copy`,
      sku: row.sku ? `${row.sku}-COPY` : "",
      shortDescription: row.shortDescription || "",
      description: row.description || "",
      price: row.price,
      compareAtPrice: row.compareAtPrice ?? "",
      currency: row.currency || DEFAULT_CURRENCY,
      stock: 0,
      category: row.category?._id || "",
      images: (row.images || []).map((img) => ({ ...img })),
      specifications: (row.specifications || []).map((sp) => ({ ...sp })),
      variants: (row.variants || []).map((v) => ({
        label: v.label,
        price: v.price,
        compareAtPrice: v.compareAtPrice ?? "",
        sku: v.sku ? `${v.sku}-COPY` : "",
      })),
      featured: row.featured,
      whatsappMessage: row.whatsappMessage || "",
      status: row.status,
      seo: {
        title: "",
        description: row.seo?.description || "",
        keywords: [...(row.seo?.keywords || [])],
        ogImage: "",
        canonicalUrl: "",
      },
    });
    setModalOpen(true);
    toast.info("Product copied — update name & images, then click Create Product.");
  };

  const openEdit = (row: ProductRow) => {
    setEditing(row);
    setCopiedFromName(null);
    setForm({
      name: row.name,
      slug: row.slug,
      sku: row.sku || "",
      shortDescription: row.shortDescription || "",
      description: row.description || "",
      price: row.price,
      compareAtPrice: row.compareAtPrice ?? "",
      currency: row.currency || DEFAULT_CURRENCY,
      stock: row.stock ?? 0,
      category: row.category?._id || "",
      images: row.images || [],
      specifications: row.specifications || [],
      variants: (row.variants || []).map((v) => ({
        label: v.label,
        price: v.price,
        compareAtPrice: v.compareAtPrice ?? "",
        sku: v.sku || "",
      })),
      featured: row.featured,
      whatsappMessage: row.whatsappMessage || "",
      status: row.status,
      seo: row.seo || emptyForm.seo,
    });
    setModalOpen(true);
  };

  const save = async () => {
    if (!form.name.trim()) {
      toast.error("Product name is required.");
      return;
    }
    setSaving(true);
    const cleanedVariants = form.variants
      .filter((v) => v.label.trim())
      .map((v) => ({
        label: v.label.trim(),
        price: Number(v.price) || 0,
        compareAtPrice:
          v.compareAtPrice === "" || v.compareAtPrice === null
            ? null
            : Number(v.compareAtPrice),
        stock: 0,
        sku: (v.sku || "").trim(),
      }));

    // Auto-sync base price to lowest variant price if variants exist and base price is 0
    const basePrice =
      Number(form.price) > 0
        ? Number(form.price)
        : cleanedVariants.length > 0
          ? Math.min(...cleanedVariants.map((v) => v.price))
          : 0;

    const payload = {
      ...form,
      slug: slugify(form.slug || form.name),
      price: basePrice,
      compareAtPrice:
        form.compareAtPrice === "" || form.compareAtPrice === null
          ? null
          : Number(form.compareAtPrice),
      stock: 0,
      category: form.category || null,
      images: form.images.filter((i) => i.url.trim()),
      specifications: form.specifications.filter(
        (s) => s.label.trim() && s.value.trim()
      ),
      variants: cleanedVariants,
    };
    const res = await apiFetch(
      editing ? `/api/products/${editing._id}` : "/api/products",
      {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      }
    );
    setSaving(false);
    if (!res.success) {
      toast.error(res.error || "Failed to save product");
      return;
    }
    toast.success(
      editing
        ? "Product updated"
        : copiedFromName
          ? "Product duplicated successfully"
          : "Product created"
    );
    setModalOpen(false);
    setCopiedFromName(null);
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/products/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleting(false);
    if (!res.success) toast.error(res.error || "Delete failed");
    else {
      toast.success("Product deleted");
      setDeleteTarget(null);
      load();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
            Products
          </h1>
          <p className="text-sm text-neutral-500">
            Manage catalog inventory, pricing, images, specifications, and SEO.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Product
        </Button>
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-neutral-100 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search products or SKU..."
              className="h-9 w-full rounded-lg border border-neutral-300 pl-9 pr-3 text-sm focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-neutral-300 bg-white px-3 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        {loading ? (
          <TableSkeleton />
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Package className="h-6 w-6" />}
              title="No products yet"
              description="Add your first product to populate the storefront catalog."
              action={
                <Button size="sm" onClick={openCreate}>
                  <Plus className="h-3.5 w-3.5" /> Add Product
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Product</th>
                    <th className="px-5 py-3 font-medium">Category</th>
                    <th className="px-5 py-3 font-medium">Price</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {items.map((row) => (
                    <tr key={row._id} className="hover:bg-neutral-50/60">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                            {row.images?.[0]?.url ? (
                              <SafeImage
                                src={row.images[0].url}
                                alt={row.name}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-neutral-400">
                                <Package className="h-4 w-4" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 font-medium text-neutral-900">
                              <span className="truncate">{row.name}</span>
                              {row.featured && (
                                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 shrink-0" />
                              )}
                            </p>
                            <p className="text-xs text-neutral-500">
                              {row.sku || `/${row.slug}`}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-neutral-600">
                        {row.category?.name || "—"}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-neutral-900">
                        {(() => {
                          const pi = getProductPriceRange(row);
                          return (
                            <div>
                              <span>{pi.display}</span>
                              {!pi.hasRange && row.compareAtPrice ? (
                                <span className="ml-1.5 text-xs font-normal text-neutral-400 line-through">
                                  {formatCurrency(row.compareAtPrice, row.currency)}
                                </span>
                              ) : null}
                              {row.variants && row.variants.length > 0 && (
                                <p className="text-[11px] font-medium text-[var(--brand-primary)]">
                                  {row.variants.length} size{row.variants.length === 1 ? "" : "s"}
                                </p>
                              )}
                            </div>
                          );
                        })()}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDuplicate(row)}
                            title="Copy / Duplicate product"
                            aria-label={`Copy ${row.name}`}
                            className="rounded-lg p-1.5 text-[var(--brand-primary)] hover:bg-[var(--brand-primary)]/10 cursor-pointer"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(row)}
                            title="Edit product"
                            aria-label={`Edit ${row.name}`}
                            className="rounded-lg p-1.5 text-neutral-600 hover:bg-neutral-100 cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
                            title="Delete product"
                            aria-label={`Delete ${row.name}`}
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setCopiedFromName(null);
        }}
        title={
          editing
            ? "Edit Product"
            : copiedFromName
              ? "Duplicate Product"
              : "Add Product"
        }
        size="xl"
        footer={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setModalOpen(false);
                setCopiedFromName(null);
              }}
            >
              Cancel
            </Button>
            <Button loading={saving} onClick={save}>
              {editing ? "Save Changes" : "Create Product"}
            </Button>
          </>
        }
      >
        <div className="space-y-5">
          {copiedFromName && !editing && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[var(--brand-primary)]/25 bg-[var(--brand-primary)]/[0.06] px-4 py-3 text-xs text-neutral-700">
              <Copy className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-primary)]" />
              <p>
                Copied from <span className="font-semibold text-neutral-900">{copiedFromName}</span>.
                Change the <span className="font-medium">name, slug, SKU, or images</span> you want to update, then click{" "}
                <span className="font-semibold text-neutral-900">Create Product</span>.
              </p>
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Product Name"
              required
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                  slug: editing ? form.slug : slugify(e.target.value),
                })
              }
            />
            <Input
              label="URL Slug"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
            />
            <Input
              label="SKU"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
            />
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              <option value="">Uncategorized</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Input
              label="Price"
              type="number"
              min={0}
              step="0.01"
              required
              value={form.price}
              onChange={(e) =>
                setForm({ ...form, price: Number(e.target.value) })
              }
            />
            <Input
              label="Compare at price"
              type="number"
              min={0}
              step="0.01"
              value={form.compareAtPrice}
              onChange={(e) =>
                setForm({ ...form, compareAtPrice: e.target.value })
              }
            />
            <Select
              label="Currency"
              value={form.currency}
              onChange={(e) =>
                setForm({ ...form, currency: e.target.value })
              }
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </Select>
            <Select
              label="Status"
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as PublishStatus })
              }
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </Select>
          </div>

          <Switch
            label="Featured product"
            description="Highlight this item on the homepage showcase."
            checked={form.featured}
            onChange={(checked) => setForm({ ...form, featured: checked })}
          />

          <Textarea
            label="Short Description"
            rows={2}
            value={form.shortDescription}
            onChange={(e) =>
              setForm({ ...form, shortDescription: e.target.value })
            }
          />

          <Textarea
            label="Custom WhatsApp Inquiry Message (optional)"
            rows={2}
            value={form.whatsappMessage}
            onChange={(e) =>
              setForm({ ...form, whatsappMessage: e.target.value })
            }
            placeholder="Leave empty to use the global Product WhatsApp template from Settings."
            hint="Supports {{siteName}}, {{productName}}, {{price}}, {{sku}}, {{productUrl}}"
          />

          <RichTextEditor
            label="Full Description"
            value={form.description}
            onChange={(html) => setForm({ ...form, description: html })}
            minHeight={180}
          />

          {/* Product Images */}
          <div className="space-y-3 rounded-xl border border-neutral-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-neutral-900">
                  Product Images
                </h4>
                <p className="text-xs text-neutral-500">
                  Drag cards or use arrows to change order. Image 1 is the main cover photo.
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setForm({
                    ...form,
                    images: [...form.images, { url: "", alt: form.name }],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" /> Add Image
              </Button>
            </div>
            {form.images.length === 0 ? (
              <p className="text-xs text-neutral-500">
                No images added yet. Click &quot;Add Image&quot; to attach media.
              </p>
            ) : (
              <div className="space-y-3">
                {form.images.map((img, i) => {
                  const isFirst = i === 0;
                  const isLast = i === form.images.length - 1;
                  const isDragging = dragImageIdx === i;
                  const isDragOver = dragOverImageIdx === i && dragImageIdx !== i;

                  return (
                    <div
                      key={`${i}-${img.url.slice(-16)}`}
                      draggable={form.images.length > 1}
                      onDragStart={(e) => {
                        setDragImageIdx(i);
                        e.dataTransfer.effectAllowed = "move";
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragOverImageIdx !== i) setDragOverImageIdx(i);
                      }}
                      onDragLeave={() => {
                        if (dragOverImageIdx === i) setDragOverImageIdx(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (dragImageIdx !== null && dragImageIdx !== i) {
                          moveImage(dragImageIdx, i);
                        }
                        setDragImageIdx(null);
                        setDragOverImageIdx(null);
                      }}
                      onDragEnd={() => {
                        setDragImageIdx(null);
                        setDragOverImageIdx(null);
                      }}
                      className={`space-y-2.5 rounded-xl border bg-white p-3 transition ${
                        isDragging
                          ? "opacity-50 border-dashed border-[var(--brand-primary)]"
                          : isDragOver
                            ? "border-[var(--brand-primary)] ring-2 ring-[var(--brand-primary)]/25 bg-[var(--brand-primary)]/[0.03]"
                            : isFirst
                              ? "border-[var(--brand-primary)]/40 bg-[var(--brand-primary)]/[0.02]"
                              : "border-neutral-200"
                      }`}
                    >
                      {/* Sort header toolbar */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {form.images.length > 1 && (
                            <span
                              title="Drag to reorder"
                              className="cursor-grab text-neutral-400 hover:text-neutral-700 active:cursor-grabbing"
                            >
                              <GripVertical className="h-4 w-4" />
                            </span>
                          )}
                          <span className="text-xs font-semibold text-neutral-800">
                            Image {i + 1}
                          </span>
                          {isFirst && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--brand-primary)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                              <Star className="h-2.5 w-2.5 fill-current" /> Cover
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          {!isFirst && (
                            <button
                              type="button"
                              onClick={() => moveImage(i, 0)}
                              title="Set as main cover photo"
                              className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-neutral-200 bg-neutral-50 px-2 text-[11px] font-medium text-neutral-700 transition hover:border-[var(--brand-primary)]/40 hover:bg-[var(--brand-primary)]/10 hover:text-[var(--brand-primary)]"
                            >
                              <Star className="h-3 w-3" /> Make Cover
                            </button>
                          )}
                          {form.images.length > 1 && (
                            <>
                              <button
                                type="button"
                                disabled={isFirst}
                                onClick={() => moveImage(i, i - 1)}
                                title="Move up"
                                aria-label={`Move image ${i + 1} up`}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-neutral-200 text-neutral-600 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isLast}
                                onClick={() => moveImage(i, i + 1)}
                                title="Move down"
                                aria-label={`Move image ${i + 1} down`}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-neutral-200 text-neutral-600 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setForm({
                                ...form,
                                images: form.images.filter((_, idx) => idx !== i),
                              })
                            }
                            title="Delete image slot"
                            aria-label={`Remove image ${i + 1}`}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-red-500 transition hover:bg-red-50"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <ImageUploadField
                        value={img.url}
                        folder="products"
                        onChange={(url) => {
                          const next = [...form.images];
                          next[i] = { ...next[i], url };
                          setForm({ ...form, images: next });
                        }}
                      />
                      <Input
                        placeholder="Alt text"
                        value={img.alt}
                        onChange={(e) => {
                          const next = [...form.images];
                          next[i] = { ...next[i], alt: e.target.value };
                          setForm({ ...form, images: next });
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Size / Variant Pricing (Optional) */}
          <div className="space-y-3 rounded-xl border border-[var(--brand-primary)]/25 bg-[var(--brand-primary)]/[0.03] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-neutral-900">
                  Size-Wise / Variant Pricing (Optional)
                </h4>
                <p className="text-xs text-neutral-500">
                  Example: Size 0 → ₹149, Size 1 → ₹199, Size 2 → ₹249 (or 18×18 in → ₹1,299). Buyers switch sizes live on the product page!
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setForm({
                    ...form,
                    variants: [
                      ...form.variants,
                      {
                        label: "",
                        price: "",
                        compareAtPrice: "",
                        sku: "",
                      },
                    ],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" /> Add Size
              </Button>
            </div>
            {form.variants.length === 0 ? (
              <p className="text-xs text-neutral-500">
                No size variants added. Product will use the single base price above.
              </p>
            ) : (
              <div className="space-y-2.5">
                {form.variants.map((v, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-2 gap-2 rounded-lg border border-neutral-200 bg-white p-3 sm:grid-cols-[1.3fr_1fr_1fr_1fr_auto] sm:items-end"
                  >
                    <Input
                      label={i === 0 ? "Size / Label *" : undefined}
                      placeholder="e.g., Size 1"
                      value={v.label}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[i] = { ...next[i], label: e.target.value };
                        setForm({ ...form, variants: next });
                      }}
                    />
                    <Input
                      label={i === 0 ? "Price (₹) *" : undefined}
                      type="number"
                      min={0}
                      step="0.01"
                      placeholder="199"
                      value={v.price}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[i] = { ...next[i], price: e.target.value };
                        setForm({ ...form, variants: next });
                      }}
                    />
                    <Input
                      label={i === 0 ? "MRP (opt.)" : undefined}
                      type="number"
                      min={0}
                      step="0.01"
                      placeholder="299"
                      value={v.compareAtPrice}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[i] = { ...next[i], compareAtPrice: e.target.value };
                        setForm({ ...form, variants: next });
                      }}
                    />
                    <Input
                      label={i === 0 ? "SKU (opt.)" : undefined}
                      placeholder="LG-S1"
                      value={v.sku}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[i] = { ...next[i], sku: e.target.value };
                        setForm({ ...form, variants: next });
                      }}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500"
                      aria-label="Remove size"
                      onClick={() =>
                        setForm({
                          ...form,
                          variants: form.variants.filter((_, idx) => idx !== i),
                        })
                      }
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Specs */}
          <div className="space-y-3 rounded-xl border border-neutral-200 p-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-neutral-900">
                Specifications
              </h4>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setForm({
                    ...form,
                    specifications: [
                      ...form.specifications,
                      { label: "", value: "" },
                    ],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" /> Add Spec
              </Button>
            </div>
            {form.specifications.map((sp, i) => (
              <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <Input
                  placeholder="Label (e.g., Material)"
                  value={sp.label}
                  onChange={(e) => {
                    const next = [...form.specifications];
                    next[i] = { ...next[i], label: e.target.value };
                    setForm({ ...form, specifications: next });
                  }}
                />
                <Input
                  placeholder="Value (e.g., Solid Oak)"
                  value={sp.value}
                  onChange={(e) => {
                    const next = [...form.specifications];
                    next[i] = { ...next[i], value: e.target.value };
                    setForm({ ...form, specifications: next });
                  }}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-red-500"
                  onClick={() =>
                    setForm({
                      ...form,
                      specifications: form.specifications.filter((_, idx) => idx !== i),
                    })
                  }
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          <SeoFields
            value={form.seo}
            onChange={(seo) => setForm({ ...form, seo })}
            previewPath={`/products/${form.slug || "product-slug"}`}
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete product"
        description={`Permanently delete "${deleteTarget?.name}"?`}
      />
    </div>
  );
}
