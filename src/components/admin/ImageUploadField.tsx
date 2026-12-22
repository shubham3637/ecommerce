"use client";

import * as React from "react";
import { FolderOpen, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { SafeImage } from "@/components/website/SafeImage";
import { apiFetch } from "@/hooks/useAdminApi";

interface ImageUploadFieldProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
  hint?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  folder = "general",
  hint,
}: ImageUploadFieldProps) {
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const handleDirectUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    const res = await apiFetch<{ url: string }>("/api/media/upload", {
      method: "POST",
      body: fd,
    });
    setUploading(false);
    e.target.value = "";
    if (!res.success || !res.data) {
      toast.error(res.error || "Image upload failed");
      return;
    }
    onChange(res.data.url);
    toast.success("Image uploaded");
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-neutral-800">
          {label}
        </label>
      )}
      <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 sm:flex-row sm:items-center">
        <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-white">
          {value ? (
            <SafeImage
              src={value}
              alt={label || "Preview"}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[11px] text-neutral-400">
              No image
            </div>
          )}
        </div>
        <div className="flex-1 space-y-2 min-w-0">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Paste image URL or upload / pick from Media Library"
            className="h-9 w-full rounded-lg border border-neutral-300 bg-white px-3 text-xs text-neutral-800 focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleDirectUpload}
            />
            <Button
              size="sm"
              variant="outline"
              loading={uploading}
              onClick={() => fileRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" /> Upload
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPickerOpen(true)}
            >
              <FolderOpen className="h-3.5 w-3.5" /> Media Library
            </Button>
            {value && (
              <Button
                size="sm"
                variant="ghost"
                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={() => onChange("")}
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </Button>
            )}
          </div>
        </div>
      </div>
      {hint && <p className="text-xs text-neutral-500">{hint}</p>}

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        folder={folder}
        onSelect={(item) => onChange(item.url)}
      />
    </div>
  );
}
