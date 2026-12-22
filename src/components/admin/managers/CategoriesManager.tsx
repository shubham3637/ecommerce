"use client";

import * as React from "react";
import { Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/admin/Modal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { ImageUploadField } from "@/components/admin/ImageUploadField";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { TableSkeleton } from "@/components/common/LoadingSkeleton";
import { SafeImage } from "@/components/website/SafeImage";
import { apiFetch } from "@/hooks/useAdminApi";
import { slugify } from "@/lib/utils/slug";
import type { CategoryType } from "@/types";

interface CategoryRow {
  _id: string;
  name: string;
  slug: string;
  type: CategoryType;
  description: string;
  image: string;
  isActive: boolean;
  displayOrder: number;
}

const emptyForm = {
  name: "",
  slug: "",
  type: "product" as CategoryType,
  description: "",
  image: "",
  isActive: true,
  displayOrder: 0,
};

export function CategoriesManager() {
  const [items, setItems] = React.useState<CategoryRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [typeFilter, setTypeFilter] = React.useState("all");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<CategoryRow | null>(null);
  const [form, setForm] = React.useState(emptyForm);
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<CategoryRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ scope: "admin" });
    if (typeFilter !== "all") params.set("type", typeFilter);
    const res = await apiFetch<CategoryRow[]>(`/api/categories?${params.toString()}`);
    if (res.success && res.data) setItems(res.data);
    else toast.error(res.error || "Failed to load categories");
    setLoading(false);
  }, [typeFilter]);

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

  const openEdit = (row: CategoryRow) => {
    setEditing(row);
    setForm({
      name: row.name,
      slug: row.slug,
      type: row.type,
      description: row.description || "",
      image: row.image || "",
      isActive: row.isActive,
      displayOrder: row.displayOrder || 0,
    });
    setModalOpen(true);
  };

  const save = async () => {
    if (!form.name.trim()) {
      toast.error("Category name is required.");
      return;
    }
    setSaving(true);
    const res = await apiFetch(
      editing ? `/api/categories/${editing._id}` : "/api/categories",
      {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify({
          ...form,
          slug: slugify(form.slug || form.name),
        }),
      }
    );
    setSaving(false);
    if (!res.success) {
      toast.error(res.error || "Failed to save category");
      return;
    }
    toast.success(editing ? "Category updated" : "Category created");
    setModalOpen(false);
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/categories/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleting(false);
    if (!res.success) toast.error(res.error || "Delete failed");
    else {
      toast.success("Category deleted");
      setDeleteTarget(null);
      load();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
            Categories
          </h1>
          <p className="text-sm text-neutral-500">
            Organize products, blog articles, and services into clean taxonomies.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> Add Category
        </Button>
      </div>

      <Card>
        <div className="flex items-center gap-3 border-b border-neutral-100 p-4">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="h-9 rounded-lg border border-neutral-300 bg-white px-3 text-sm"
          >
            <option value="all">All types</option>
            <option value="product">Products</option>
            <option value="blog">Blogs</option>
            <option value="service">Services</option>
          </select>
        </div>

        {loading ? (
          <TableSkeleton />
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Tags className="h-6 w-6" />}
              title="No categories found"
              description="Create categories to help visitors filter your catalog and articles."
              action={
                <Button size="sm" onClick={openCreate}>
                  <Plus className="h-3.5 w-3.5" /> Add Category
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 font-medium">Type</th>
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {items.map((row) => (
                  <tr key={row._id} className="hover:bg-neutral-50/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                          {row.image ? (
                            <SafeImage
                              src={row.image}
                              alt={row.name}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-neutral-400">
                              <Tags className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-neutral-900">{row.name}</p>
                          <p className="text-xs text-neutral-500">/{row.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="default" className="capitalize">
                        {row.type}
                      </Badge>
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
        title={editing ? "Edit Category" : "Add Category"}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={save}>
              {editing ? "Save Changes" : "Create Category"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Name"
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
              label="Slug"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
            />
            <Select
              label="Type"
              value={form.type}
              onChange={(e) =>
                setForm({ ...form, type: e.target.value as CategoryType })
              }
            >
              <option value="product">Product</option>
              <option value="blog">Blog</option>
              <option value="service">Service</option>
            </Select>
            <Input
              label="Display Order"
              type="number"
              min={0}
              value={form.displayOrder}
              onChange={(e) =>
                setForm({ ...form, displayOrder: Number(e.target.value) || 0 })
              }
            />
          </div>
          <Textarea
            label="Description"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <ImageUploadField
            label="Category Image"
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
            folder="categories"
          />
          <Switch
            label="Active"
            checked={form.isActive}
            onChange={(checked) => setForm({ ...form, isActive: checked })}
          />
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete category"
        description={`Delete "${deleteTarget?.name}"? Associated products or posts will be uncategorized.`}
      />
    </div>
  );
}
