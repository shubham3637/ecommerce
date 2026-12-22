import { sanitizeRichText } from "@/lib/sanitize";
import { cn } from "@/lib/utils/cn";

interface SafeHtmlProps {
  html: string;
  className?: string;
}

/**
 * Renders sanitized editorial HTML produced by the Admin Rich Text Editor.
 * All scripts, iframes, event handlers, and unsafe URLs are stripped server-side
 * before save AND again before render.
 */
export function SafeHtml({ html, className }: SafeHtmlProps) {
  const safe = sanitizeRichText(html || "");
  if (!safe) return null;
  return (
    <div
      className={cn("editorial-content", className)}
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  );
}
