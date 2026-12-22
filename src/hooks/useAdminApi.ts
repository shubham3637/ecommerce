"use client";

import type { ApiResponse } from "@/types";

export async function apiFetch<T>(
  url: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const isFormData = options?.body instanceof FormData;
  const res = await fetch(url, {
    credentials: "same-origin",
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(options?.headers || {}),
    },
  });

  const json = (await res.json().catch(() => ({
    success: false,
    error: `Request failed with status ${res.status}`,
  }))) as ApiResponse<T>;

  if (!res.ok && json.success !== false) {
    return {
      success: false,
      error: json.error || `Request failed with status ${res.status}`,
    };
  }
  return json;
}
