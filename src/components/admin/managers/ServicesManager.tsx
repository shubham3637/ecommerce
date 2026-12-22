"use client";

import * as React from "react";
import { Briefcase, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { Modal } from "@/components/admin/Modal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { SeoFields } from "@/components/admin/SeoFields";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { TableSkeleton } from "@/components/common/LoadingSkeleton";
import { LUCIDE_ICON_OPTIONS } from "@/constants";
import { apiFetch } from "@/hooks/useAdminApi";
import { slugify } from "@/lib/utils/slug";
import type { SeoMeta } from "@/types";

interface ServiceRow {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  icon: string;
  image: string;
  features: string[];
  priceLabel: string;
  displayOrder: number;
  isActive: boolean;
  seo: SeoMeta;
}

const emptyForm = {
  title: "",
  slug: "",
  shortDescription: "",
  description: "",
  icon: "Briefcase",
  image: "",
  featuresText: "",
  priceLabel: "",
  displayOrder: 0,
  isActive: true,
  seo: { title: "", description: "", keywords: [], ogImage: "", canonicalUrl: "" } as SeoMeta,
};

export function ServicesManager() {
  const [items, setItems] = React.useState<ServiceRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ServiceRow | null>(null);
  const [form, setForm] = React.useState(emptyForm);
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<ServiceRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<ServiceRow[]>("/api/services?scope=admin");
    if (res.success && res.data) setItems(res.data);
    else toast.error(res.error || "Failed to load services");
    setLoading(false);
  }, []);

  React.useEffect(() => {
    const id = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(id);
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, displayOrder: items.length });
    setModalOpen(true);
  };

  const openEdit = (row: ServiceRow) => {
    setEditing(row);
    setForm({
      title: row.title,
      slug: row.slug,
      shortDescription: row.shortDescription || "",
      description: row.description || "",
      icon: row.icon || "Briefcase",
      image: row.image || "",
      featuresText: (row.features || []).join("\n"),
      priceLabel: row.priceLabel || "",
      displayOrder: row.displayOrder || 0,
      isActive: row.isActive,
      seo: row.seo || emptyForm.seo,
    });
    setModalOpen(true);
  };

  const save = async () => {
    if (!form.title.trim()) {
      toast.error("Service title is required.");
      return;
    }
    setSaving(true);
    const payload = {
      title: form.title,
      slug: slugify(form.slug || form.title),
      shortDescription: form.shortDescription,
      description: form.description,
      icon: form.icon,
      image: form.image,
      features: form.featuresText
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean),
      priceLabel: form.priceLabel,
      displayOrder: Number(form.displayOrder) || 0,
      isActive: form.isActive,
      seo: form.seo,
    };
    const res = await apiFetch(
      editing ? `/api/services/${editing._id}` : "/api/services",
      {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      }
    );
    setSaving(false);
    if (!res.success) {
      toast.error(res.error || "Failed to save service");
      return;
    }
    toast.success(editing ? "Service updated" : "Service created");
    setModalOpen(false);
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/services/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleting(false);
    if (!res.success) toast.error(res.error || "Delete failed");
    else {
      toast.success("Service deleted");
      setDeleteTarget(null);
      load();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
            Services
          </h1>
          <p className="text-sm text-neutral-500">
            Configure service offerings, ordering, features, and visibility.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Service
        </Button>
      </div>

      <Card>
        {loading ? (
          <TableSkeleton />
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Briefcase className="h-6 w-6" />}
              title="No services yet"
              description="Add your first service to feature it across the website."
              action={
                <Button size="sm" onClick={openCreate}>
                  <Plus className="h-3.5 w-3.5" /> Add Service
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Service</th>
                  <th className="px-5 py-3 font-medium">Price Label</th>
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {items.map((row) => (
                  <tr key={row._id} className="hover:bg-neutral-50/60">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-neutral-900">{row.title}</p>
                      <p className="text-xs text-neutral-500">/services/{row.slug}</p>
                    </td>
                    <td className="px-5 py-3.5 text-neutral-600">
                      {row.priceLabel || "—"}
                    </td>
                    <td className="px-5 py-3.5 text-neutral-600">{row.displayOrder}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={row.isActive ? "active" : "inactive"} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(row)}
                          className="rounded-lg p-1.5 text-neutral-600 hover:bg-neutral-100 cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(row)}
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
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Service" : "Add Service"}
        size="xl"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={save}>
              {editing ? "Save Changes" : "Create Service"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Title"
              required
              value={form.title}
              onChange={(e) =>
                setForm({
                  ...form,
                  title: e.target.value,
                  slug: editing ? form.slug : slugify(e.target.value),
                })
              }
            />
            <Input
              label="URL Slug"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
            />
            <Select
              label="Icon"
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
            >
              {LUCIDE_ICON_OPTIONS.map((ic) => (
                <option key={ic} value={ic}>
                  {ic}
                </option>
              ))}
            </Select>
            <Input
              label="Price Label (optional)"
              placeholder="e.g., From ₹25,000"
              value={form.priceLabel}
              onChange={(e) => setForm({ ...form, priceLabel: e.target.value })}
            />
            <Input
              label="Display Order"
              type="number"
              min={0}
              value={form.displayOrder}
              onChange={(e) =>
                setForm({ ...form, displayOrder: Number(e.target.value) || 0 })
              }
            />
            <div className="flex items-end pb-1">
              <Switch
                label="Active (visible on site)"
                checked={form.isActive}
                onChange={(checked) => setForm({ ...form, isActive: checked })}
              />
            </div>
          </div>
          <Textarea
            label="Short Description"
            rows={2}
            value={form.shortDescription}
            onChange={(e) =>
              setForm({ ...form, shortDescription: e.target.value })
            }
          />
          <Textarea
            label="Key Deliverables / Features (one per line)"
            rows={3}
            value={form.featuresText}
            onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
          />
          <ImageUploadField
            label="Service Image"
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
            folder="services"
          />
          <RichTextEditor
            label="Full Description"
            value={form.description}
            onChange={(html) => setForm({ ...form, description: html })}
            minHeight={180}
          />
          <SeoFields
            value={form.seo}
            onChange={(seo) => setForm({ ...form, seo })}
            previewPath={`/services/${form.slug || "service-slug"}`}
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete service"
        description={`Permanently delete "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
