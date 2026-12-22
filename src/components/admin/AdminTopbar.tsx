"use client";

import { useRouter } from "next/navigation";
import { LogOut, Menu, Shield } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { apiFetch } from "@/hooks/useAdminApi";
import type { SessionPayload } from "@/types";

interface AdminTopbarProps {
  session: SessionPayload;
  onMenuClick: () => void;
}

export function AdminTopbar({ session, onMenuClick }: AdminTopbarProps) {
  const router = useRouter();

  const handleLogout = async () => {
    await apiFetch("/api/auth/logout", { method: "POST" });
    toast.success("Signed out");
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-neutral-200 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-50 lg:hidden cursor-pointer"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="hidden sm:flex items-center gap-2 text-xs text-neutral-500">
          <Shield className="h-3.5 w-3.5 text-[var(--brand-primary)]" />
          <span className="capitalize font-medium text-neutral-700">
            {session.role.replace("_", " ")}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-medium text-neutral-900 leading-tight">
            {session.name}
          </p>
          <p className="text-xs text-neutral-500">{session.email}</p>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--brand-primary)] text-xs font-semibold text-white">
          {session.name
            .split(" ")
            .map((p) => p[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()}
        </div>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </header>
  );
}
