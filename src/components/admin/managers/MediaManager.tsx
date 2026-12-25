"use client";

import * as React from "react";
import { Copy, FolderOpen, Search, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Pagination } from "@/components/admin/Pagination";
import { EmptyState } from "@/components/common/EmptyState";
import { SafeImage } from "@/components/website/SafeImage";
import { apiFetch } from "@/hooks/useAdminApi";
import { useDebounce } from "@/hooks/useDebounce";
import { formatFileSize } from "@/lib/utils/format";
import type { PaginationMeta } from "@/types";

interface MediaRow {
  _id: string;
  filename: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  provider: string;
  alt: string;
  folder: string;
  createdAt: string;
}

export function MediaManager() {
  const [items, setItems] = React.useState<MediaRow[]>([]);
  const [pagination, setPagination] = React.useState<PaginationMeta | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [uploading, setUploading] = React.useState(false);
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [folder, setFolder] = React.useState("all");
  const [deleteTarget, setDeleteTarget] = React.useState<MediaRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const debounced = useDebounce(search, 250);

  const load = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      limit: "24",
    });
    if (debounced) params.set("search", debounced);
    if (folder !== "all") params.set("folder", folder);

    const res = await apiFetch<MediaRow[]>(`/api/media?${params.toString()}`);
    if (res.success && res.data) {
      setItems(res.data);
      setPagination(res.pagination || null);
    } else toast.error(res.error || "Failed to load media library");
    setLoading(false);
  }, [page, debounced, folder]);

  React.useEffect(() => {
    const id = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(id);
  }, [load]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    let okCount = 0;
    for (const file of files) {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder === "all" ? "general" : folder);
      const res = await apiFetch<MediaRow>("/api/media/upload", {
        method: "POST",
        body: fd,
      });
      if (res.success) okCount += 1;
      else toast.error(`${file.name}: ${res.error || "Upload failed"}`);
    }
    setUploading(false);
    e.target.value = "";
    if (okCount > 0) {
      toast.success(`Uploaded ${okCount} image(s)`);
      load();
    }
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Image URL copied");
    } catch {
      toast.error("Could not copy URL");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/media/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleting(false);
    if (!res.success) {
      toast.error(res.error || "Could not delete media");
      return;
    }
    toast.success("Image deleted");
    setDeleteTarget(null);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
            Media Library
          </h1>
          <p className="text-sm text-neutral-500">
            Upload, preview, organize, and safely remove images across your site.
          </p>
        </div>
        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleUpload}
          />
          <Button loading={uploading} onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" /> Upload Images
          </Button>
        </div>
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
              placeholder="Search filenames or alt text..."
              className="h-9 w-full rounded-lg border border-neutral-300 pl-9 pr-3 text-sm focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
            />
          </div>
          <select
            value={folder}
            onChange={(e) => {
              setFolder(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-neutral-300 bg-white px-3 text-sm"
          >
            <option value="all">All folders</option>
            <option value="general">General</option>
            <option value="banners">Banners</option>
            <option value="products">Products</option>
            <option value="categories">Categories</option>
            <option value="services">Services</option>
            <option value="blogs">Blogs</option>
            <option value="pages">Pages</option>
          </select>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square animate-pulse rounded-xl bg-neutral-200/70"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={<FolderOpen className="h-6 w-6" />}
              title="No media uploaded yet"
              description="Upload JPEG, PNG, WebP, GIF, AVIF, ICO, or safe SVG images (up to 5 MB each)."
              action={
                <Button size="sm" onClick={() => fileRef.current?.click()}>
                  <Upload className="h-3.5 w-3.5" /> Upload Images
                </Button>
              }
            />
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="group overflow-hidden rounded-xl border border-neutral-200 bg-white"
                >
                  <div className="relative aspect-square bg-neutral-100">
                    <SafeImage
                      src={item.url}
                      alt={item.alt || item.originalName}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-gradient-to-t from-black/60 to-transparent p-2 opacity-0 transition group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => copyUrl(item.url)}
                        className="rounded-lg bg-white/90 p-1.5 text-neutral-800 hover:bg-white cursor-pointer"
                        title="Copy URL"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="rounded-lg bg-red-600/90 p-1.5 text-white hover:bg-red-700 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-medium text-neutral-800">
                      {item.originalName}
                    </p>
                    <p className="text-[11px] text-neutral-400">
                      {formatFileSize(item.size)} · {item.folder}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <Pagination pagination={pagination} onPageChange={setPage} />
      </Card>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete media file"
        description={`Delete "${deleteTarget?.originalName}"? Deletion is blocked if the image is still used on any page, product, banner, or post.`}
      />
    </div>
  );
}
