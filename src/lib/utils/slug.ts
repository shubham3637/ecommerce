export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['"`]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizeSlug(input: string, fallback?: string): string {
  const cleaned = slugify(input);
  if (cleaned) return cleaned;
  return fallback ? slugify(fallback) : "";
}
