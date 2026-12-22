"use client";

import * as React from "react";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  RemoveFormatting,
  Underline,
} from "lucide-react";
import { MediaPickerModal } from "@/components/admin/MediaPickerModal";
import { cn } from "@/lib/utils/cn";

interface RichTextEditorProps {
  label?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
}

export function RichTextEditor({
  label,
  value,
  onChange,
  placeholder = "Start writing content...",
  minHeight = 260,
}: RichTextEditorProps) {
  const editorRef = React.useRef<HTMLDivElement>(null);
  const [sourceMode, setSourceMode] = React.useState(false);
  const [mediaOpen, setMediaOpen] = React.useState(false);
  const lastExternalRef = React.useRef<string>(value);

  React.useEffect(() => {
    if (!sourceMode && editorRef.current && value !== lastExternalRef.current) {
      editorRef.current.innerHTML = value || "";
      lastExternalRef.current = value;
    }
  }, [value, sourceMode]);

  React.useEffect(() => {
    if (!sourceMode && editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || "";
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceMode]);

  const exec = (cmd: string, arg?: string) => {
    if (sourceMode) return;
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    const next = editorRef.current?.innerHTML || "";
    lastExternalRef.current = next;
    onChange(next);
  };

  const insertLink = () => {
    const url = window.prompt("Enter link URL (https:// or /path):", "https://");
    if (!url) return;
    exec("createLink", url);
  };

  const toolbarBtn =
    "flex h-8 w-8 items-center justify-center rounded-md text-neutral-600 hover:bg-neutral-200/80 hover:text-neutral-900 transition cursor-pointer";

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-neutral-800">
          {label}
        </label>
      )}
      <div className="overflow-hidden rounded-xl border border-neutral-300 bg-white focus-within:border-[var(--brand-primary)] focus-within:ring-2 focus-within:ring-[var(--brand-primary)]/20">
        <div className="flex flex-wrap items-center gap-0.5 border-b border-neutral-200 bg-neutral-50 px-2 py-1.5">
          <button
            type="button"
            onClick={() => exec("bold")}
            className={toolbarBtn}
            title="Bold"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => exec("italic")}
            className={toolbarBtn}
            title="Italic"
          >
            <Italic className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => exec("underline")}
            className={toolbarBtn}
            title="Underline"
          >
            <Underline className="h-4 w-4" />
          </button>
          <div className="mx-1 h-5 w-px bg-neutral-300" />
          <button
            type="button"
            onClick={() => exec("formatBlock", "H2")}
            className={toolbarBtn}
            title="Heading 2"
          >
            <Heading2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => exec("formatBlock", "H3")}
            className={toolbarBtn}
            title="Heading 3"
          >
            <Heading3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => exec("formatBlock", "BLOCKQUOTE")}
            className={toolbarBtn}
            title="Quote"
          >
            <Quote className="h-4 w-4" />
          </button>
          <div className="mx-1 h-5 w-px bg-neutral-300" />
          <button
            type="button"
            onClick={() => exec("insertUnorderedList")}
            className={toolbarBtn}
            title="Bullet list"
          >
            <List className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => exec("insertOrderedList")}
            className={toolbarBtn}
            title="Numbered list"
          >
            <ListOrdered className="h-4 w-4" />
          </button>
          <div className="mx-1 h-5 w-px bg-neutral-300" />
          <button
            type="button"
            onClick={insertLink}
            className={toolbarBtn}
            title="Insert link"
          >
            <Link2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setMediaOpen(true)}
            className={toolbarBtn}
            title="Insert image from Media Library"
          >
            <ImageIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => exec("removeFormat")}
            className={toolbarBtn}
            title="Clear formatting"
          >
            <RemoveFormatting className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setSourceMode((s) => !s)}
            className={cn(
              "ml-auto flex h-8 items-center gap-1 rounded-md px-2.5 text-xs font-medium cursor-pointer",
              sourceMode
                ? "bg-[var(--brand-primary)] text-white"
                : "text-neutral-600 hover:bg-neutral-200/80"
            )}
            title="Toggle HTML source"
          >
            <Code className="h-3.5 w-3.5" /> HTML
          </button>
        </div>

        {sourceMode ? (
          <textarea
            value={value}
            onChange={(e) => {
              lastExternalRef.current = e.target.value;
              onChange(e.target.value);
            }}
            style={{ minHeight }}
            className="w-full p-4 font-mono text-xs text-neutral-800 focus:outline-none"
            placeholder="<p>Write safe HTML content...</p>"
          />
        ) : (
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            data-placeholder={placeholder}
            style={{ minHeight }}
            onInput={(e) => {
              const html = (e.target as HTMLDivElement).innerHTML;
              lastExternalRef.current = html;
              onChange(html);
            }}
            className="editorial-content p-4 text-sm text-neutral-900 focus:outline-none empty:before:text-neutral-400 empty:before:content-[attr(data-placeholder)]"
          />
        )}
      </div>
      <p className="text-[11px] text-neutral-500">
        HTML is automatically sanitized server-side. Scripts, iframes, and inline event handlers are stripped.
      </p>

      <MediaPickerModal
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        folder="content"
        onSelect={(item) => {
          const safeAlt = (item.alt || item.originalName).replace(/"/g, "");
          exec(
            "insertHTML",
            `<img src="${item.url}" alt="${safeAlt}" />`
          );
        }}
      />
    </div>
  );
}
