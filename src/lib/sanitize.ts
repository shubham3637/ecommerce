// Strict pure-TS HTML sanitizer (safe on Node.js & Edge without jsdom overhead)
// Allows only safe editorial tags and safe attributes; strips scripts, events, and javascript: URIs.

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "ul",
  "ol",
  "li",
  "blockquote",
  "code",
  "pre",
  "a",
  "hr",
  "img",
  "span",
  "div",
]);

const ALLOWED_ATTRS: Record<string, Set<string>> = {
  a: new Set(["href", "title", "target", "rel"]),
  img: new Set(["src", "alt", "title", "width", "height", "loading"]),
  code: new Set(["class"]),
  pre: new Set(["class"]),
  "*": new Set([]),
};

const VOID_TAGS = new Set(["br", "hr", "img"]);

export function isSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") || trimmed.startsWith("#")) return true;
  try {
    const parsed = new URL(trimmed);
    return ["http:", "https:", "mailto:", "tel:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function stripHtml(input: string): string {
  return input
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function sanitizeRichText(dirty: string): string {
  if (!dirty) return "";

  // Drop dangerous container tags with their contents
  let html = dirty
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[\s\S]*?\/?>/gi, "")
    .replace(/<svg[\s\S]*?<\/svg>/gi, "")
    .replace(/<math[\s\S]*?<\/math>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  // Process remaining HTML tags via allowlist
  html = html.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (match, rawTag, rawAttrs) => {
    const tag = String(rawTag).toLowerCase();
    const isClosing = match.startsWith("</");

    if (!ALLOWED_TAGS.has(tag)) {
      return "";
    }

    if (isClosing) {
      return VOID_TAGS.has(tag) ? "" : `</${tag}>`;
    }

    const allowedForTag = ALLOWED_ATTRS[tag] ?? new Set<string>();
    const safeAttrParts: string[] = [];

    if (rawAttrs && allowedForTag.size > 0) {
      const attrRegex =
        /([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
      let attrMatch: RegExpExecArray | null;
      while ((attrMatch = attrRegex.exec(rawAttrs)) !== null) {
        const attrName = attrMatch[1].toLowerCase();
        const attrVal = attrMatch[2] ?? attrMatch[3] ?? attrMatch[4] ?? "";

        if (attrName.startsWith("on")) continue;
        if (!allowedForTag.has(attrName)) continue;

        if (attrName === "href" || attrName === "src") {
          if (!isSafeUrl(attrVal)) continue;
        }

        if (attrName === "target") {
          if (attrVal !== "_blank" && attrVal !== "_self") continue;
        }

        if (attrName === "class") {
          const cleanClass = attrVal.replace(/[^a-zA-Z0-9_\-\s]/g, "");
          safeAttrParts.push(`class="${escapeHtml(cleanClass)}"`);
          continue;
        }

        safeAttrParts.push(`${attrName}="${escapeHtml(attrVal)}"`);
      }

      if (tag === "a" && safeAttrParts.some((p) => p.includes('target="_blank"'))) {
        if (!safeAttrParts.some((p) => p.startsWith("rel="))) {
          safeAttrParts.push('rel="noopener noreferrer"');
        }
      }
    }

    const attrString = safeAttrParts.length > 0 ? ` ${safeAttrParts.join(" ")}` : "";
    return VOID_TAGS.has(tag) ? `<${tag}${attrString} />` : `<${tag}${attrString}>`;
  });

  return html.trim();
}

export function sanitizePlainText(input: string): string {
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}
