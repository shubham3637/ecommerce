"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Package, Search, X } from "lucide-react";
import { SafeImage } from "@/components/website/SafeImage";
import { useDebounce } from "@/hooks/useDebounce";
import { formatCurrency } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

interface SearchProductItem {
  _id: string;
  name: string;
  slug: string;
  sku?: string;
  price: number;
  currency?: string;
  category?: { name: string } | null;
  images?: { url: string; alt?: string }[];
}

interface ProductSearchProps {
  className?: string;
  inputClassName?: string;
  placeholder?: string;
  autoFocus?: boolean;
  onNavigate?: () => void;
}

export function ProductSearch({
  className,
  inputClassName,
  placeholder = "Search products or code...",
  autoFocus = false,
  onNavigate,
}: ProductSearchProps) {
  const router = useRouter();
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [results, setResults] = React.useState<SearchProductItem[]>([]);
  const [total, setTotal] = React.useState(0);
  const debounced = useDebounce(query.trim(), 220);

  React.useEffect(() => {
    if (!debounced) return;

    const controller = new AbortController();
    let active = true;
    const run = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products?search=${encodeURIComponent(debounced)}&limit=6`,
          { signal: controller.signal }
        );
        const json = (await res.json()) as {
          success?: boolean;
          data?: SearchProductItem[];
          pagination?: { total?: number };
        };
        if (active && json.success) {
          setResults(json.data || []);
          setTotal(json.pagination?.total ?? (json.data?.length || 0));
        }
      } catch {
        // Ignore abort errors
      } finally {
        if (active) setLoading(false);
      }
    };
    void run();

    return () => {
      active = false;
      controller.abort();
    };
  }, [debounced]);

  React.useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setOpen(false);
    onNavigate?.();
    router.push(`/products?search=${encodeURIComponent(trimmed)}`);
  };

  const handleSelect = () => {
    setOpen(false);
    setQuery("");
    onNavigate?.();
  };

  const showDropdown = open && query.trim().length > 0;

  return (
    <div ref={wrapperRef} className={cn("relative", className)}>
      <form onSubmit={handleSubmit} role="search" className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          autoFocus={autoFocus}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            if (!val.trim()) {
              setResults([]);
              setTotal(0);
              setLoading(false);
            }
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setOpen(false);
              inputRef.current?.blur();
            }
          }}
          placeholder={placeholder}
          aria-label="Search products"
          className={cn(
            "h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-white pl-9 pr-8 text-sm text-neutral-900 placeholder:text-neutral-400 transition focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20 [&::-webkit-search-cancel-button]:hidden",
            inputClassName
          )}
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResults([]);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </form>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl shadow-neutral-900/12 sm:left-auto sm:w-96">
          {loading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-8 text-sm text-neutral-500">
              <Loader2 className="h-4 w-4 animate-spin text-[var(--brand-primary)]" />
              Searching products...
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-8 text-center">
              <Package className="mx-auto mb-2 h-6 w-6 text-neutral-300" />
              <p className="text-sm font-medium text-neutral-700">
                No products found
              </p>
              <p className="mt-0.5 text-xs text-neutral-500">
                Try another name, category, or SKU code.
              </p>
            </div>
          ) : (
            <>
              <ul className="max-h-80 divide-y divide-neutral-100 overflow-y-auto">
                {results.map((item) => (
                  <li key={item._id}>
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={handleSelect}
                      className="flex items-center gap-3 px-4 py-3 transition hover:bg-neutral-50"
                    >
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100">
                        {item.images?.[0]?.url ? (
                          <SafeImage
                            src={item.images[0].url}
                            alt={item.images[0].alt || item.name}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-neutral-400">
                            <Package className="h-4 w-4" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-neutral-900">
                          {item.name}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-neutral-500">
                          {item.category?.name && (
                            <span className="truncate">{item.category.name}</span>
                          )}
                          {item.sku && (
                            <span className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] text-neutral-600">
                              {item.sku}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-neutral-900">
                        {formatCurrency(item.price, item.currency)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={`/products?search=${encodeURIComponent(query.trim())}`}
                onClick={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
                className="flex items-center justify-center gap-1.5 border-t border-neutral-100 bg-neutral-50 px-4 py-3 text-xs font-semibold text-[var(--brand-primary)] transition hover:bg-neutral-100"
              >
                View all {total} result{total === 1 ? "" : "s"} for &ldquo;{query.trim()}&rdquo;
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>
      )}
    </div>
  );
}
