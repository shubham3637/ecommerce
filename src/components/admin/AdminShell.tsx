"use client";

import * as React from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import type { SessionPayload } from "@/types";

interface AdminShellProps {
  session: SessionPayload;
  siteName: string;
  children: React.ReactNode;
}

export function AdminShell({ session, siteName, children }: AdminShellProps) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-[#f5f6f8]">
      <AdminSidebar
        siteName={siteName}
        role={session.role}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex min-h-screen flex-col lg:pl-64">
        <AdminTopbar
          session={session}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
