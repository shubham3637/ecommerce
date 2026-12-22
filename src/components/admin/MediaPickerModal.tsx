"use client";

import * as React from "react";
import { Check, Search, Upload } from "lucide-react";
import { toast } from "sonner";
import { Modal } from "@/components/admin/Modal";
import { Button } from "@/components/ui/Button";
import { SafeImage } from "@/components/website/SafeImage";
import { apiFetch } from "@/hooks/useAdminApi";
import { useDebounce } from "@/hooks/useDebounce";
import { cn } from "@/lib/utils/cn";
import { formatFileSize } from "@/lib/utils/format";

interface MediaItem {
  _id: string;
  url: string;
  originalName: string;
  alt: string;
  size: number;
  folder: string;
}

interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (item: MediaItem) => void;
  folder?: string;
}

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
  folder = "general",
}: MediaPickerModalProps) {
  const [items, setItems] = React.useState<MediaItem[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const debounced = useDebounce(search, 250);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const loadMedia = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ limit: "48" });
    if (debounced) params.set("search", debounced);
    const res = await apiFetch<MediaItem[]>(`/api/media?${params.toString()}`);
    if (res.success && res.data) {
      setItems(res.data);
    }
    setLoading(false);
  }, [debounced]);

  React.useEffect(() => {
    if (!open) return;
    const id = setTimeout(() => {
      setSelectedId(null);
      void loadMedia();
    }, 0);
    return () => clearTimeout(id);
  }, [open, loadMedia]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    const res = await apiFetch<MediaItem>("/api/media/upload", {
      method: "POST",
      body: fd,
    });
    setUploading(false);
    e.target.value = "";
    if (!res.success || !res.data) {
      toast.error(res.error || "Upload failed");
      return;
    }
    toast.success("Image uploaded");
    setItems((prev) => [res.data!, ...prev]);
    setSelectedId(res.data._id);
  };

  const selected = items.find((i) => i._id === selectedId);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Media Library"
      description="Select an existing image or upload a new one."
      size="xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!selected}
            onClick={() => {
              if (selected) {
                onSelect(selected);
                onClose();
              }
            }}
          >
            Use selected image
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search uploaded media..."
              className="h-9 w-full rounded-lg border border-neutral-300 pl-9 pr-3 text-sm focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
            />
          </div>
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleUpload}
            />
            <Button
              size="sm"
              loading={uploading}
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="h-4 w-4" /> Upload image
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="aspect-square animate-pulse rounded-xl bg-neutral-200/70"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-300 py-14 text-center text-sm text-neutral-500">
            No images found. Upload one to get started.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {items.map((item) => {
              const active = item._id === selectedId;
              return (
                <button
                  key={item._id}
                  type="button"
                  onClick={() => setSelectedId(item._id)}
                  className={cn(
                    "group relative overflow-hidden rounded-xl border text-left transition cursor-pointer",
                    active
                      ? "border-[var(--brand-primary)] ring-2 ring-[var(--brand-primary)]/30"
                      : "border-neutral-200 hover:border-neutral-400"
                  )}
                >
                  <div className="relative aspect-square bg-neutral-100">
                    <SafeImage
                      src={item.url}
                      alt={item.alt || item.originalName}
                      fill
                      className="object-cover"
                    />
                    {active && (
                      <div className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--brand-primary)] text-white shadow">
                        <Check className="h-3.5 w-3.5" />
                      </div>
                    )}
                  </div>
                  <div className="p-2">
                    <p className="truncate text-xs font-medium text-neutral-800">
                      {item.originalName}
                    </p>
                    <p className="text-[11px] text-neutral-400">
                      {formatFileSize(item.size)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
