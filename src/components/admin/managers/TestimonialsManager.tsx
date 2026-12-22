"use client";

import * as React from "react";
import { Pencil, Plus, Quote, Star, Trash2, X } from "lucide-react";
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
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { TableSkeleton } from "@/components/common/LoadingSkeleton";
import { apiFetch } from "@/hooks/useAdminApi";

interface TestimonialRow {
  _id: string;
  customerName: string;
  designation: string;
  company: string;
  avatar: string;
  images?: { url: string; alt?: string }[];
  rating: number;
  review: string;
  featured: boolean;
  isActive: boolean;
  displayOrder: number;
}

const emptyForm = {
  customerName: "",
  designation: "",
  company: "",
  avatar: "",
  images: [] as { url: string; alt: string }[],
  rating: 5,
  review: "",
  featured: false,
  isActive: true,
  displayOrder: 0,
};

export function TestimonialsManager() {
  const [items, setItems] = React.useState<TestimonialRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<TestimonialRow | null>(null);
  const [form, setForm] = React.useState(emptyForm);
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<TestimonialRow | null>(
    null
  );
  const [deleting, setDeleting] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const res = await apiFetch<TestimonialRow[]>("/api/testimonials?scope=admin");
    if (res.success && res.data) setItems(res.data);
    else toast.error(res.error || "Failed to load testimonials");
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
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (row: TestimonialRow) => {
    setEditing(row);
    setForm({
      customerName: row.customerName,
      designation: row.designation || "",
      company: row.company || "",
      avatar: row.avatar || "",
      images: (row.images || []).map((i) => ({ url: i.url, alt: i.alt || "" })),
      rating: row.rating,
      review: row.review,
      featured: row.featured,
      isActive: row.isActive,
      displayOrder: row.displayOrder || 0,
    });
    setModalOpen(true);
  };

  const save = async () => {
    if (!form.customerName.trim() || form.review.trim().length < 10) {
      toast.error("Customer name and review (at least 10 characters) are required.");
      return;
    }
    setSaving(true);
    const res = await apiFetch(
      editing ? `/api/testimonials/${editing._id}` : "/api/testimonials",
      {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify({
          ...form,
          images: form.images.filter((i) => i.url.trim()),
          rating: Number(form.rating),
          displayOrder: Number(form.displayOrder) || 0,
        }),
      }
    );
    setSaving(false);
    if (!res.success) {
      toast.error(res.error || "Failed to save testimonial");
      return;
    }
    toast.success(editing ? "Testimonial updated" : "Testimonial added");
    setModalOpen(false);
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/testimonials/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleting(false);
    if (!res.success) toast.error(res.error || "Delete failed");
    else {
      toast.success("Testimonial deleted");
      setDeleteTarget(null);
      load();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
            Testimonials
          </h1>
          <p className="text-sm text-neutral-500">
            Curate verified customer reviews and star ratings.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Testimonial
        </Button>
      </div>

      <Card>
        {loading ? (
          <TableSkeleton />
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Quote className="h-6 w-6" />}
              title="No testimonials yet"
              description="Add customer stories to build trust on your public pages."
              action={
                <Button size="sm" onClick={openCreate}>
                  <Plus className="h-3.5 w-3.5" /> Add Testimonial
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Rating</th>
                  <th className="px-5 py-3 font-medium">Review</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {items.map((row) => (
                  <tr key={row._id} className="hover:bg-neutral-50/60">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-neutral-900">
                        {row.customerName}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {[row.designation, row.company].filter(Boolean).join(", ") ||
                          "—"}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: row.rating }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-current" />
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 max-w-md">
                      <p className="truncate text-neutral-600">{row.review}</p>
                      {row.images && row.images.length > 0 && (
                        <p className="mt-0.5 text-[11px] font-medium text-[var(--brand-primary)]">
                          {row.images.length} photo(s) attached
                        </p>
                      )}
                    </td>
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
        title={editing ? "Edit Testimonial" : "Add Testimonial"}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={save}>
              {editing ? "Save Changes" : "Create Testimonial"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Customer Name"
              required
              value={form.customerName}
              onChange={(e) =>
                setForm({ ...form, customerName: e.target.value })
              }
            />
            <Input
              label="Designation"
              value={form.designation}
              onChange={(e) =>
                setForm({ ...form, designation: e.target.value })
              }
            />
            <Input
              label="Company"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
            />
            <Select
              label="Rating"
              value={String(form.rating)}
              onChange={(e) =>
                setForm({ ...form, rating: Number(e.target.value) })
              }
            >
              <option value="5">5 stars</option>
              <option value="4">4 stars</option>
              <option value="3">3 stars</option>
              <option value="2">2 stars</option>
              <option value="1">1 star</option>
            </Select>
          </div>
          <Textarea
            label="Review"
            required
            rows={4}
            value={form.review}
            onChange={(e) => setForm({ ...form, review: e.target.value })}
          />
          <ImageUploadField
            label="Customer Avatar (optional)"
            value={form.avatar}
            onChange={(url) => setForm({ ...form, avatar: url })}
            folder="testimonials"
          />

          {/* Optional Multiple Review Photos */}
          <div className="space-y-3 rounded-xl border border-neutral-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-neutral-900">
                  Review Photos (Optional)
                </h4>
                <p className="text-xs text-neutral-500">
                  Add multiple customer photos — clicking any photo opens a full lightbox gallery.
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                disabled={form.images.length >= 10}
                onClick={() =>
                  setForm({
                    ...form,
                    images: [...form.images, { url: "", alt: "" }],
                  })
                }
              >
                <Plus className="h-3.5 w-3.5" /> Add Photo
              </Button>
            </div>
            {form.images.length === 0 ? (
              <p className="text-xs text-neutral-500">
                No review photos added yet. This field is completely optional.
              </p>
            ) : (
              form.images.map((img, i) => (
                <div key={i} className="space-y-2 border-t border-neutral-100 pt-3">
                  <ImageUploadField
                    label={`Photo ${i + 1}`}
                    value={img.url}
                    folder="testimonials"
                    onChange={(url) => {
                      const next = [...form.images];
                      next[i] = { ...next[i], url };
                      setForm({ ...form, images: next });
                    }}
                  />
                  <div className="flex gap-2">
                    <Input
                      placeholder="Caption / alt text (optional)"
                      value={img.alt}
                      onChange={(e) => {
                        const next = [...form.images];
                        next[i] = { ...next[i], alt: e.target.value };
                        setForm({ ...form, images: next });
                      }}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500"
                      onClick={() =>
                        setForm({
                          ...form,
                          images: form.images.filter((_, idx) => idx !== i),
                        })
                      }
                      aria-label="Remove photo"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="flex flex-wrap gap-6">
            <Switch
              label="Featured"
              checked={form.featured}
              onChange={(checked) => setForm({ ...form, featured: checked })}
            />
            <Switch
              label="Active"
              checked={form.isActive}
              onChange={(checked) => setForm({ ...form, isActive: checked })}
            />
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete testimonial"
        description={`Delete testimonial from "${deleteTarget?.customerName}"?`}
      />
    </div>
  );
}
