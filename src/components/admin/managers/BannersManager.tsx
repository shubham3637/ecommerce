"use client";

import * as React from "react";
import { Image as ImageIcon, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Switch } from "@/components/ui/Switch";
import { Modal } from "@/components/admin/Modal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { SafeImage } from "@/components/website/SafeImage";
import { TableSkeleton } from "@/components/common/LoadingSkeleton";
import { apiFetch } from "@/hooks/useAdminApi";

interface BannerRow {
  _id: string;
  heading: string;
  subheading: string;
  description: string;
  desktopImage: string;
  mobileImage: string;
  ctaText: string;
  ctaUrl: string;
  secondaryCtaText: string;
  secondaryCtaUrl: string;
  displayOrder: number;
  isActive: boolean;
}

const emptyForm = {
  heading: "",
  subheading: "",
  description: "",
  desktopImage: "",
  mobileImage: "",
  ctaText: "",
  ctaUrl: "",
  secondaryCtaText: "",
  secondaryCtaUrl: "",
  displayOrder: 0,
  isActive: true,
};

export function BannersManager() {
  const [items, setItems] = React.useState<BannerRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<BannerRow | null>(null);
  const [form, setForm] = React.useState(emptyForm);
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<BannerRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<BannerRow[]>("/api/banners?scope=admin");
    if (res.success && res.data) setItems(res.data);
    else toast.error(res.error || "Failed to load banners");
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

  const openEdit = (row: BannerRow) => {
    setEditing(row);
    setForm({
      heading: row.heading,
      subheading: row.subheading || "",
      description: row.description || "",
      desktopImage: row.desktopImage,
      mobileImage: row.mobileImage || "",
      ctaText: row.ctaText || "",
      ctaUrl: row.ctaUrl || "",
      secondaryCtaText: row.secondaryCtaText || "",
      secondaryCtaUrl: row.secondaryCtaUrl || "",
      displayOrder: row.displayOrder || 0,
      isActive: row.isActive,
    });
    setModalOpen(true);
  };

  const save = async () => {
    if (!form.heading.trim() || !form.desktopImage.trim()) {
      toast.error("Heading and desktop banner image are required.");
      return;
    }
    setSaving(true);
    const res = await apiFetch(
      editing ? `/api/banners/${editing._id}` : "/api/banners",
      {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(form),
      }
    );
    setSaving(false);
    if (!res.success) {
      toast.error(res.error || "Failed to save banner");
      return;
    }
    toast.success(editing ? "Banner updated" : "Banner created");
    setModalOpen(false);
    load();
  };

  const toggleActive = async (row: BannerRow) => {
    const res = await apiFetch(`/api/banners/${row._id}`, {
      method: "PATCH",
      body: JSON.stringify({ isActive: !row.isActive }),
    });
    if (!res.success) toast.error(res.error || "Failed to update status");
    else {
      toast.success(row.isActive ? "Banner disabled" : "Banner enabled");
      load();
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/banners/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleting(false);
    if (!res.success) toast.error(res.error || "Delete failed");
    else {
      toast.success("Banner deleted");
      setDeleteTarget(null);
      load();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
            Banners
          </h1>
          <p className="text-sm text-neutral-500">
            Manage homepage hero banners for desktop and mobile devices.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Banner
        </Button>
      </div>

      <Card>
        {loading ? (
          <TableSkeleton />
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<ImageIcon className="h-6 w-6" />}
              title="No banners yet"
              description="Add hero banners to showcase promotions and key messages on your homepage."
              action={
                <Button size="sm" onClick={openCreate}>
                  <Plus className="h-3.5 w-3.5" /> Add Banner
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Banner</th>
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-5 py-3 font-medium">CTA</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {items.map((row) => (
                  <tr key={row._id} className="hover:bg-neutral-50/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                          <SafeImage
                            src={row.desktopImage}
                            alt={row.heading}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-neutral-900">
                            {row.heading}
                          </p>
                          <p className="truncate text-xs text-neutral-500">
                            {row.subheading || row.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-neutral-600">{row.displayOrder}</td>
                    <td className="px-5 py-3.5 text-xs text-neutral-600">
                      {row.ctaText ? `${row.ctaText} → ${row.ctaUrl}` : "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => toggleActive(row)}
                        className="cursor-pointer"
                      >
                        <StatusBadge status={row.isActive ? "active" : "inactive"} />
                      </button>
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
        title={editing ? "Edit Banner" : "Add Banner"}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={save}>
              {editing ? "Save Changes" : "Create Banner"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Heading"
              required
              value={form.heading}
              onChange={(e) => setForm({ ...form, heading: e.target.value })}
            />
            <Input
              label="Subheading / Eyebrow"
              value={form.subheading}
              onChange={(e) => setForm({ ...form, subheading: e.target.value })}
            />
          </div>
          <Textarea
            label="Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <ImageUploadField
            label="Desktop Banner Image *"
            value={form.desktopImage}
            onChange={(url) => setForm({ ...form, desktopImage: url })}
            folder="banners"
          />
          <ImageUploadField
            label="Mobile Banner Image (optional)"
            value={form.mobileImage}
            onChange={(url) => setForm({ ...form, mobileImage: url })}
            folder="banners"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Primary CTA Text"
              value={form.ctaText}
              onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
            />
            <Input
              label="Primary CTA URL"
              value={form.ctaUrl}
              onChange={(e) => setForm({ ...form, ctaUrl: e.target.value })}
              placeholder="/products"
            />
            <Input
              label="Secondary CTA Text"
              value={form.secondaryCtaText}
              onChange={(e) =>
                setForm({ ...form, secondaryCtaText: e.target.value })
              }
            />
            <Input
              label="Secondary CTA URL"
              value={form.secondaryCtaUrl}
              onChange={(e) =>
                setForm({ ...form, secondaryCtaUrl: e.target.value })
              }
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
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete banner"
        description={`Delete banner "${deleteTarget?.heading}"?`}
      />
    </div>
  );
}
