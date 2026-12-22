"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function PageViewTracker({ enabled = true }: { enabled?: boolean }) {
  const pathname = usePathname();

  useEffect(() => {
    if (!enabled || !pathname || pathname.startsWith("/admin")) return;
    fetch("/api/pageview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname, enabled]);

  return null;
}
