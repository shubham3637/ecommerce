import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { ALLOWED_IMAGE_MIME_TYPES, MAX_UPLOAD_SIZE_BYTES } from "@/constants";

export type StorageProvider = "local" | "cloudinary" | "s3";

export interface UploadResult {
  filename: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  provider: StorageProvider;
  publicId?: string;
}

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
  "image/svg+xml": ".svg",
  "image/x-icon": ".ico",
  "image/vnd.microsoft.icon": ".ico",
};

function sanitizeBaseName(name: string): string {
  const base = path.basename(name, path.extname(name));
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return cleaned || "image";
}

function getLocalUploadDir(): string {
  const raw = (process.env.LOCAL_UPLOAD_DIR || "uploads").replace(/[^a-zA-Z0-9_-]/g, "");
  const folder = raw || "uploads";
  return path.join(/*turbopackIgnore: true*/ process.cwd(), folder);
}

/**
 * Validates file magic bytes / basic content signature in addition to MIME type.
 */
function hasValidImageSignature(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  switch (mimeType) {
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/png":
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case "image/gif":
      return buffer.subarray(0, 3).toString("ascii") === "GIF";
    case "image/webp":
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
        buffer.subarray(8, 12).toString("ascii") === "WEBP"
      );
    case "image/avif":
      return (
        buffer.length >= 12 &&
        buffer.subarray(4, 8).toString("ascii") === "ftyp"
      );
    case "image/x-icon":
    case "image/vnd.microsoft.icon":
      return (
        buffer.length >= 6 &&
        buffer[0] === 0x00 &&
        buffer[1] === 0x00 &&
        buffer[2] === 0x01 &&
        buffer[3] === 0x00 &&
        (buffer[4] | (buffer[5] << 8)) >= 1
      );
    case "image/svg+xml": {
      const text = buffer.subarray(0, 512).toString("utf8").toLowerCase();
      // Reject SVGs containing script tags or inline event handlers
      if (/<script|on\w+\s*=|javascript:/i.test(buffer.toString("utf8"))) {
        return false;
      }
      return text.includes("<svg");
    }
    default:
      return false;
  }
}

export function validateImageFile(file: File): void {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    throw new Error(
      `Unsupported image type "${file.type}". Allowed: JPEG, PNG, WebP, GIF, AVIF, SVG, ICO.`
    );
  }
  if (file.size <= 0) {
    throw new Error("Uploaded file is empty.");
  }
  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    throw new Error(
      `File exceeds the maximum allowed size of ${MAX_UPLOAD_SIZE_BYTES / (1024 * 1024)} MB.`
    );
  }
}

export function getActiveStorageProvider(): StorageProvider {
  const configured = (process.env.STORAGE_PROVIDER || "local").toLowerCase();
  if (configured === "cloudinary") return "cloudinary";
  if (configured === "s3") return "s3";
  return "local";
}

async function uploadToLocal(
  buffer: Buffer,
  filename: string,
  originalName: string,
  mimeType: string
): Promise<UploadResult> {
  const dir = getLocalUploadDir();
  await fs.mkdir(dir, { recursive: true });
  const targetPath = path.join(/*turbopackIgnore: true*/ dir, filename);

  // Prevent path traversal
  if (!targetPath.startsWith(dir + path.sep)) {
    throw new Error("Invalid upload destination path.");
  }

  await fs.writeFile(targetPath, buffer);
  return {
    filename,
    originalName,
    url: `/api/uploads/${encodeURIComponent(filename)}`,
    mimeType,
    size: buffer.byteLength,
    provider: "local",
  };
}

async function uploadToCloudinary(
  buffer: Buffer,
  filename: string,
  originalName: string,
  mimeType: string
): Promise<UploadResult> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const folder = process.env.CLOUDINARY_FOLDER || "dynamic-site";

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary storage is selected, but CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, or CLOUDINARY_API_SECRET is missing."
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = path.basename(filename, path.extname(filename));
  const signaturePayload = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(signaturePayload)
    .digest("hex");

  const form = new FormData();
  const arrayCopy = new Uint8Array(buffer);
  form.append("file", new Blob([arrayCopy], { type: mimeType }), filename);
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("public_id", publicId);
  form.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    { method: "POST", body: form }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Cloudinary upload failed: ${errText}`);
  }

  const json = (await res.json()) as { secure_url: string; public_id: string };
  return {
    filename,
    originalName,
    url: json.secure_url,
    mimeType,
    size: buffer.byteLength,
    provider: "cloudinary",
    publicId: json.public_id,
  };
}

export async function uploadImage(file: File): Promise<UploadResult> {
  validateImageFile(file);

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (!hasValidImageSignature(buffer, file.type)) {
    throw new Error("File contents do not match a valid, safe image format.");
  }

  const ext = MIME_TO_EXT[file.type] || ".bin";
  const baseName = sanitizeBaseName(file.name);
  const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
  const filename = `${baseName}-${uniqueSuffix}${ext}`;

  const provider = getActiveStorageProvider();

  if (provider === "cloudinary") {
    return uploadToCloudinary(buffer, filename, file.name, file.type);
  }

  if (provider === "s3") {
    throw new Error(
      "S3 storage adapter requires installing @aws-sdk/client-s3 and configuring S3_* environment variables. Use STORAGE_PROVIDER=local or STORAGE_PROVIDER=cloudinary out of the box."
    );
  }

  return uploadToLocal(buffer, filename, file.name, file.type);
}

export async function deleteStoredFile(
  filename: string,
  provider: StorageProvider,
  publicId?: string
): Promise<void> {
  if (provider === "local") {
    const safeName = path.basename(filename);
    const dir = getLocalUploadDir();
    const filePath = path.join(/*turbopackIgnore: true*/ dir, safeName);
    if (!filePath.startsWith(dir + path.sep)) return;
    try {
      await fs.unlink(filePath);
    } catch {
      // File may already be removed; do not block DB cleanup
    }
    return;
  }

  if (provider === "cloudinary" && publicId) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) return;

    const timestamp = Math.floor(Date.now() / 1000);
    const sig = crypto
      .createHash("sha1")
      .update(`public_id=${publicId}&timestamp=${timestamp}${apiSecret}`)
      .digest("hex");

    const form = new FormData();
    form.append("public_id", publicId);
    form.append("api_key", apiKey);
    form.append("timestamp", String(timestamp));
    form.append("signature", sig);

    await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/destroy`,
      { method: "POST", body: form }
    ).catch(() => {});
  }
}

export async function readLocalUpload(filename: string): Promise<{
  buffer: Buffer;
  contentType: string;
} | null> {
  const safeName = path.basename(filename);
  const dir = getLocalUploadDir();
  const filePath = path.join(/*turbopackIgnore: true*/ dir, safeName);
  if (!filePath.startsWith(dir + path.sep)) return null;

  try {
    const buffer = await fs.readFile(filePath);
    const ext = path.extname(safeName).toLowerCase();
    const contentType =
      Object.entries(MIME_TO_EXT).find(([, e]) => e === ext)?.[0] ||
      "application/octet-stream";
    return { buffer, contentType };
  } catch {
    return null;
  }
}
