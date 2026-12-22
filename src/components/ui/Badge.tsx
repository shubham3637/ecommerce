import * as React from "react";
import { cn } from "@/lib/utils/cn";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "danger" | "info" | "neutral";
}

const variantMap: Record<NonNullable<BadgeProps["variant"]>, string> = {
  default: "bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]",
  success: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70",
  warning: "bg-amber-50 text-amber-700 ring-1 ring-amber-200/70",
  danger: "bg-red-50 text-red-700 ring-1 ring-red-200/70",
  info: "bg-blue-50 text-blue-700 ring-1 ring-blue-200/70",
  neutral: "bg-neutral-100 text-neutral-600 ring-1 ring-neutral-200/70",
};

export function Badge({
  className,
  variant = "default",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        variantMap[variant],
        className
      )}
      {...props}
    />
  );
}
