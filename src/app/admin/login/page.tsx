"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { apiFetch } from "@/hooks/useAdminApi";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin/dashboard";
  const [serverError, setServerError] = React.useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginInput) => {
    setServerError("");
    const res = await apiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(values),
    });

    if (!res.success) {
      setServerError(res.error || "Sign in failed. Please check your credentials.");
      return;
    }

    toast.success("Welcome back!");
    const safeNext =
      nextPath.startsWith("/admin") && !nextPath.startsWith("/admin/login")
        ? nextPath
        : "/admin/dashboard";
    router.push(safeNext);
    router.refresh();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f4f3ef] px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-600 transition hover:text-neutral-900"
        >
          <ArrowLeft className="h-4 w-4" /> Back to website
        </Link>

        <div className="rounded-3xl border border-neutral-200 bg-white p-8 shadow-xl shadow-neutral-900/5">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--brand-primary)] text-white shadow-sm">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-neutral-900">
              Admin Console
            </h1>
            <p className="mt-1.5 text-sm text-neutral-500">
              Sign in with your administrator credentials to manage site content.
            </p>
          </div>

          {serverError && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="admin@example.com"
              error={errors.email?.message}
              {...register("email")}
            />
            <Input
              label="Password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              error={errors.password?.message}
              {...register("password")}
            />

            <Button
              type="submit"
              size="lg"
              className="mt-2 w-full"
              loading={isSubmitting}
            >
              <Lock className="h-4 w-4" /> Sign in
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-neutral-400">
            Protected by HTTP-only signed session cookies and role-based access control.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <React.Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f4f3ef]">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-neutral-300 border-t-[var(--brand-primary)]" />
        </div>
      }
    >
      <LoginFormInner />
    </React.Suspense>
  );
}
