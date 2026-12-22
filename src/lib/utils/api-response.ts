import { NextResponse } from "next/server";
import { ZodError } from "zod";
import type { ApiResponse, PaginationMeta } from "@/types";

export function ok<T>(
  data: T,
  message?: string,
  status = 200,
  pagination?: PaginationMeta,
  headers?: HeadersInit
) {
  const body: ApiResponse<T> = {
    success: true,
    data,
    ...(message ? { message } : {}),
    ...(pagination ? { pagination } : {}),
  };
  return NextResponse.json(body, { status, headers });
}

export function fail(
  error: string,
  status = 400,
  errors?: Record<string, string[]>,
  headers?: HeadersInit
) {
  const body: ApiResponse = {
    success: false,
    error,
    ...(errors ? { errors } : {}),
  };
  return NextResponse.json(body, { status, headers });
}

export function buildPagination(
  page: number,
  limit: number,
  total: number
): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    page,
    limit,
    total,
    totalPages,
    hasNext: page < totalPages,
    hasPrev: page > 1,
  };
}

export function parsePaginationParams(searchParams: URLSearchParams) {
  const rawPage = Number(searchParams.get("page") || "1");
  const rawLimit = Number(searchParams.get("limit") || "12");
  const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit >= 1 && rawLimit <= 100
      ? Math.floor(rawLimit)
      : 12;
  const skip = (page - 1) * limit;
  const search = (searchParams.get("search") || "").trim();
  const sort = (searchParams.get("sort") || "-createdAt").trim();
  return { page, limit, skip, search, sort };
}

interface MongoLikeError {
  code?: number;
  name?: string;
  keyPattern?: Record<string, unknown>;
  message?: string;
}

export function handleApiError(err: unknown) {
  if (err instanceof ZodError) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const key = issue.path.join(".") || "form";
      if (!fieldErrors[key]) fieldErrors[key] = [];
      fieldErrors[key].push(issue.message);
    }
    return fail("Validation failed. Please check your input.", 422, fieldErrors);
  }

  const e = err as MongoLikeError;

  if (e?.code === 11000) {
    const fields = Object.keys(e.keyPattern || {});
    const fieldName = fields[0] || "value";
    return fail(
      `A record with this ${fieldName} already exists.`,
      409,
      { [fieldName]: [`This ${fieldName} is already in use.`] }
    );
  }

  if (e?.name === "CastError") {
    return fail("Invalid resource identifier.", 400);
  }

  if (e?.name === "ValidationError") {
    return fail(e.message || "Database validation failed.", 422);
  }

  if (
    e?.message?.includes("MONGODB_URI") ||
    e?.name === "MongooseServerSelectionError" ||
    e?.name === "MongoNetworkError"
  ) {
    return fail(
      "Database connection unavailable. Please verify MONGODB_URI and ensure MongoDB is running.",
      503
    );
  }

  console.error("[API Error]", err);
  return fail("An unexpected server error occurred.", 500);
}
