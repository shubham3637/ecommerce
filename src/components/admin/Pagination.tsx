"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { PaginationMeta } from "@/types";

interface PaginationProps {
  pagination: PaginationMeta | null;
  onPageChange: (page: number) => void;
}

export function Pagination({ pagination, onPageChange }: PaginationProps) {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { page, totalPages, total, hasPrev, hasNext } = pagination;

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-neutral-100 px-5 py-3.5 sm:flex-row">
      <p className="text-xs text-neutral-500">
        Page <span className="font-medium text-neutral-800">{page}</span> of{" "}
        <span className="font-medium text-neutral-800">{totalPages}</span> ({total}{" "}
        total records)
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={!hasPrev}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!hasNext}
          onClick={() => onPageChange(page + 1)}
        >
          Next <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
