import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-6 py-24 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
        <Compass className="h-8 w-8" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">
        404 · Not Found
      </p>
      <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight text-neutral-900">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-neutral-600">
        The page you are looking for may have been moved, unpublished, or does not exist.
      </p>
      <div className="mt-8 flex items-center gap-3">
        <Link
          href="/"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--brand-primary)] px-6 text-sm font-semibold text-white transition hover:opacity-90"
        >
          <ArrowLeft className="h-4 w-4" /> Return home
        </Link>
        <Link
          href="/contact"
          className="inline-flex h-11 items-center rounded-xl border border-neutral-300 bg-white px-6 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50"
        >
          Contact us
        </Link>
      </div>
    </div>
  );
}
