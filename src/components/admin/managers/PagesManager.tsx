"use client";

import * as React from "react";
import Link from "next/link";
import {
  ExternalLink,
  FileText,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Pagination } from "@/components/admin/Pagination";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { TableSkeleton } from "@/components/common/LoadingSkeleton";
import { apiFetch } from "@/hooks/useAdminApi";
import { useDebounce } from "@/hooks/useDebounce";
import { formatDate } from "@/lib/utils/format";
import type { PaginationMeta } from "@/types";

interface PageRow {
  _id: string;
  title: string;
  slug: string;
  status: "draft" | "published";
  isSystem: boolean;
  showInNav: boolean;
  sections: unknown[];
  updatedAt: string;
}

export function PagesManager() {
  const [items, setItems] = React.useState<PageRow[]>([]);
  const [pagination, setPagination] = React.useState<PaginationMeta | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [deleteTarget, setDeleteTarget] = React.useState<PageRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const debounced = useDebounce(search, 250);

  const load = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      scope: "admin",
      page: String(page),
      limit: "15",
    });
    if (debounced) params.set("search", debounced);
    if (statusFilter !== "all") params.set("status", statusFilter);

    const res = await apiFetch<PageRow[]>(`/api/pages?${params.toString()}`);
    if (res.success && res.data) {
      setItems(res.data);
      setPagination(res.pagination || null);
    } else {
      toast.error(res.error || "Failed to load pages");
    }
    setLoading(false);
  }, [page, debounced, statusFilter]);

  React.useEffect(() => {
    const id = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(id);
  }, [load]);

  const toggleStatus = async (row: PageRow) => {
    const next = row.status === "published" ? "draft" : "published";
    const res = await apiFetch(`/api/pages/${row._id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: next }),
    });
    if (!res.success) {
      toast.error(res.error || "Could not update status");
      return;
    }
    toast.success(`Page marked as ${next}`);
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/pages/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleting(false);
    if (!res.success) {
      toast.error(res.error || "Could not delete page");
      return;
    }
    toast.success("Page deleted");
    setDeleteTarget(null);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
            Pages
          </h1>
          <p className="text-sm text-neutral-500">
            Build dynamic pages with reusable sections and SEO metadata.
          </p>
        </div>
        <Link
          href="/admin/pages/new"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-white shadow-sm transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Create Page
        </Link>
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
              placeholder="Search pages..."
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
              icon={<FileText className="h-6 w-6" />}
              title="No pages found"
              description="Create your first dynamic page using the section builder."
              action={
                <Link
                  href="/admin/pages/new"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Create Page
                </Link>
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Page</th>
                    <th className="px-5 py-3 font-medium">Sections</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Updated</th>
                    <th className="px-5 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {items.map((row) => {
                    const href = row.slug === "home" ? "/" : `/${row.slug}`;
                    return (
                      <tr key={row._id} className="hover:bg-neutral-50/60">
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-neutral-900">{row.title}</p>
                          <p className="text-xs text-neutral-500">{href}</p>
                        </td>
                        <td className="px-5 py-3.5 text-neutral-600">
                          {row.sections?.length || 0} section(s)
                        </td>
                        <td className="px-5 py-3.5">
                          <button
                            type="button"
                            onClick={() => toggleStatus(row)}
                            className="cursor-pointer"
                            title="Toggle publish status"
                          >
                            <StatusBadge status={row.status} />
                          </button>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-neutral-500">
                          {formatDate(row.updatedAt)}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1.5">
                            {row.status === "published" && (
                              <Link
                                href={href}
                                target="_blank"
                                className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
                                title="View live"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </Link>
                            )}
                            <Link
                              href={`/admin/pages/${row._id}`}
                              className="rounded-lg p-1.5 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                              title="Edit page"
                            >
                              <Pencil className="h-4 w-4" />
                            </Link>
                            {!row.isSystem && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(row)}
                                className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                                title="Delete page"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete page"
        description={`Are you sure you want to permanently delete "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
