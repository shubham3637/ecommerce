"use client";

import * as React from "react";
import Link from "next/link";
import { BookOpen, ExternalLink, Pencil, Plus, Search, Trash2 } from "lucide-react";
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
import type { PaginationMeta, PublishStatus } from "@/types";

interface BlogRow {
  _id: string;
  title: string;
  slug: string;
  status: PublishStatus;
  authorName: string;
  category: { name: string } | null;
  tags: string[];
  publishedAt: string | null;
  updatedAt: string;
}

export function BlogsManager() {
  const [items, setItems] = React.useState<BlogRow[]>([]);
  const [pagination, setPagination] = React.useState<PaginationMeta | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [deleteTarget, setDeleteTarget] = React.useState<BlogRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const debounced = useDebounce(search, 250);

  const load = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      scope: "admin",
      page: String(page),
      limit: "12",
    });
    if (debounced) params.set("search", debounced);
    if (statusFilter !== "all") params.set("status", statusFilter);

    const res = await apiFetch<BlogRow[]>(`/api/blogs?${params.toString()}`);
    if (res.success && res.data) {
      setItems(res.data);
      setPagination(res.pagination || null);
    } else toast.error(res.error || "Failed to load blogs");
    setLoading(false);
  }, [page, debounced, statusFilter]);

  React.useEffect(() => {
    const id = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(id);
  }, [load]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/blogs/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleting(false);
    if (!res.success) toast.error(res.error || "Delete failed");
    else {
      toast.success("Blog post deleted");
      setDeleteTarget(null);
      load();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
            Blogs
          </h1>
          <p className="text-sm text-neutral-500">
            Publish editorial articles with rich text formatting, tags, and SEO metadata.
          </p>
        </div>
        <Link
          href="/admin/blogs/new"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--brand-primary)] px-4 text-sm font-medium text-white shadow-sm transition hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> Write Post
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
              placeholder="Search articles or tags..."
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
              icon={<BookOpen className="h-6 w-6" />}
              title="No blog posts yet"
              description="Create your first editorial article to share insights and attract organic traffic."
              action={
                <Link
                  href="/admin/blogs/new"
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-4 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Write Post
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
                    <th className="px-5 py-3 font-medium">Article</th>
                    <th className="px-5 py-3 font-medium">Category</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Updated</th>
                    <th className="px-5 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {items.map((row) => (
                    <tr key={row._id} className="hover:bg-neutral-50/60">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-neutral-900">{row.title}</p>
                        <p className="text-xs text-neutral-500">
                          {row.authorName || "Admin"} · /blog/{row.slug}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-neutral-600">
                        {row.category?.name || "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="px-5 py-3.5 text-xs text-neutral-500">
                        {formatDate(row.updatedAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          {row.status === "published" && (
                            <Link
                              href={`/blog/${row.slug}`}
                              target="_blank"
                              className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Link>
                          )}
                          <Link
                            href={`/admin/blogs/${row._id}`}
                            className="rounded-lg p-1.5 text-neutral-600 hover:bg-neutral-100"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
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
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete blog post"
        description={`Delete "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
