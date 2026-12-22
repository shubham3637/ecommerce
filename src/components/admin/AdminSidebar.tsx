"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  FileText,
  FolderOpen,
  Image,
  Inbox,
  LayoutDashboard,
  Package,
  Quote,
  Settings,
  Tags,
  Users,
  X,
} from "lucide-react";
import { ADMIN_NAV_ITEMS, ROLE_HIERARCHY } from "@/constants";
import type { AdminRole } from "@/types";
import { cn } from "@/lib/utils/cn";

const ICON_MAP = {
  LayoutDashboard,
  FileText,
  Image,
  Package,
  Tags,
  Briefcase,
  BookOpen,
  Quote,
  Inbox,
  FolderOpen,
  Users,
  Settings,
} as const;

interface AdminSidebarProps {
  siteName: string;
  role: AdminRole;
  open: boolean;
  onClose: () => void;
}

export function AdminSidebar({
  siteName,
  role,
  open,
  onClose,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const visibleItems = ADMIN_NAV_ITEMS.filter((item) => {
    if (!item.roles || item.roles.length === 0) return true;
    return item.roles.some((r) => ROLE_HIERARCHY[role] >= ROLE_HIERARCHY[r]);
  });

  const navContent = (
    <div className="flex h-full flex-col bg-[#111315] text-neutral-300">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link
          href="/admin/dashboard"
          className="flex items-center gap-2.5 min-w-0"
          onClick={onClose}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-primary)] text-xs font-bold text-white">
            {siteName.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {siteName}
            </p>
            <p className="text-[10px] uppercase tracking-widest text-neutral-400">
              Admin Console
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-neutral-400 hover:bg-white/10 hover:text-white lg:hidden cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleItems.map((item) => {
          const Icon =
            ICON_MAP[item.icon as keyof typeof ICON_MAP] || LayoutDashboard;
          const isActive =
            pathname === item.href ||
            (item.href !== "/admin/dashboard" &&
              pathname.startsWith(`${item.href}/`));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-white/12 text-white"
                  : "text-neutral-400 hover:bg-white/6 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-center rounded-xl border border-white/15 px-3 py-2 text-xs font-medium text-neutral-200 transition hover:bg-white/10"
        >
          View Live Website ↗
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-[1px]"
            onClick={onClose}
          />
          <aside className="relative z-10 h-full w-64 shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
