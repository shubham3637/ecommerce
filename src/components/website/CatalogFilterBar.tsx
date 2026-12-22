"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

interface FilterBarProps {
  categories: { slug: string; name: string }[];
  basePath: string;
  showSort?: boolean;
  placeholder?: string;
}

export function CatalogFilterBar({
  categories,
  basePath,
  showSort = true,
  placeholder = "Search...",
}: FilterBarProps) {
  const router = useRouter();
  const params = useSearchParams();
  const [search, setSearch] = React.useState(params.get("search") || "");
  const currentCat = params.get("category") || "all";
  const currentSort = params.get("sort") || "newest";

  const apply = (next: { search?: string; category?: string; sort?: string }) => {
    const sp = new URLSearchParams();
    const s = next.search !== undefined ? next.search : search;
    const c = next.category !== undefined ? next.category : currentCat;
    const so = next.sort !== undefined ? next.sort : currentSort;
    if (s.trim()) sp.set("search", s.trim());
    if (c && c !== "all") sp.set("category", c);
    if (showSort && so && so !== "newest") sp.set("sort", so);
    const qs = sp.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            apply({ search });
          }}
          className="relative flex-1 max-w-md"
        >
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={placeholder}
            className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-white pl-10 pr-20 text-sm text-neutral-900 focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-[var(--brand-primary)] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            Search
          </button>
        </form>

        {showSort && (
          <select
            value={currentSort}
            onChange={(e) => apply({ sort: e.target.value })}
            className="h-11 rounded-xl border border-[var(--border-subtle)] bg-white px-4 text-sm text-neutral-800"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A to Z</option>
          </select>
        )}
      </div>

      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => apply({ category: "all" })}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
              currentCat === "all"
                ? "bg-[var(--brand-primary)] text-white"
                : "border border-[var(--border-subtle)] bg-white text-neutral-700 hover:border-neutral-400"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => apply({ category: cat.slug })}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                currentCat === cat.slug
                  ? "bg-[var(--brand-primary)] text-white"
                  : "border border-[var(--border-subtle)] bg-white text-neutral-700 hover:border-neutral-400"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
