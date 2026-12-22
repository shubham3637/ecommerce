"use client";

import * as React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Briefcase,
  Eye,
  FileText,
  Inbox,
  Package,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/common/LoadingSkeleton";
import { apiFetch } from "@/hooks/useAdminApi";
import { formatDateTime } from "@/lib/utils/format";

interface DashboardPayload {
  stats: {
    totalVisitors: number;
    totalPageViews: number;
    totalEnquiries: number;
    newEnquiries: number;
    totalUsers: number;
    totalPages: number;
    publishedPages: number;
    totalProducts: number;
    publishedProducts: number;
    totalServices: number;
    totalBlogs: number;
    publishedBlogs: number;
    totalBanners: number;
    totalTestimonials: number;
    totalMedia: number;
  };
  chartData: {
    date: string;
    views: number;
    visitors: number;
    enquiries: number;
  }[];
  statusBreakdown: { status: string; count: number }[];
  recentEnquiries: {
    _id: string;
    name: string;
    email: string;
    subject: string;
    status: string;
    createdAt: string;
  }[];
  recentActivities: {
    _id: string;
    actorName: string;
    action: string;
    entityType: string;
    summary: string;
    createdAt: string;
  }[];
}

export function DashboardClient() {
  const [data, setData] = React.useState<DashboardPayload | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    setError("");
    const res = await apiFetch<DashboardPayload>("/api/dashboard");
    if (!res.success || !res.data) {
      setError(res.error || "Failed to load dashboard metrics.");
    } else {
      setData(res.data);
    }
    setLoading(false);
  }, []);

  React.useEffect(() => {
    const id = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(id);
  }, [load]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <Skeleton className="h-80 rounded-2xl xl:col-span-2" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return <ErrorState message={error} onRetry={load} />;
  }

  const { stats, chartData, statusBreakdown, recentEnquiries, recentActivities } =
    data;

  const statCards = [
    {
      label: "Unique Visitors",
      value: stats.totalVisitors.toLocaleString(),
      sub: `${stats.totalPageViews.toLocaleString()} total views`,
      icon: Eye,
      href: "/admin/settings",
    },
    {
      label: "Enquiries",
      value: stats.totalEnquiries.toLocaleString(),
      sub: `${stats.newEnquiries} new awaiting reply`,
      icon: Inbox,
      href: "/admin/enquiries",
    },
    {
      label: "Users",
      value: stats.totalUsers.toLocaleString(),
      sub: "CRM & subscribers",
      icon: Users,
      href: "/admin/users",
    },
    {
      label: "Published Pages",
      value: `${stats.publishedPages} / ${stats.totalPages}`,
      sub: `${stats.publishedBlogs} published blogs`,
      icon: FileText,
      href: "/admin/pages",
    },
    {
      label: "Products & Services",
      value: (stats.totalProducts + stats.totalServices).toLocaleString(),
      sub: `${stats.publishedProducts} live products · ${stats.totalServices} services`,
      icon: Package,
      href: "/admin/products",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight text-neutral-900">
            Dashboard
          </h1>
          <p className="text-sm text-neutral-500">
            Live overview aggregated directly from your MongoDB collections.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/pages/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--brand-primary)] px-3.5 text-xs font-semibold text-white transition hover:opacity-90"
          >
            <FileText className="h-3.5 w-3.5" /> New Page
          </Link>
          <Link
            href="/admin/blogs/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3.5 text-xs font-medium text-neutral-800 transition hover:bg-neutral-50"
          >
            <BookOpen className="h-3.5 w-3.5" /> Write Blog
          </Link>
          <Link
            href="/admin/services"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3.5 text-xs font-medium text-neutral-800 transition hover:bg-neutral-50"
          >
            <Briefcase className="h-3.5 w-3.5" /> Services
          </Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href} className="group block">
              <Card className="h-full transition hover:border-neutral-300 hover:shadow-md">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-neutral-500">
                      {card.label}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)]">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold tracking-tight text-neutral-900">
                    {card.value}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">{card.sub}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <div>
              <h2 className="text-base font-semibold text-neutral-900">
                Visitors & Enquiries (Last 14 Days)
              </h2>
              <p className="text-xs text-neutral-500">
                Real tracked page views and enquiry submissions from MongoDB
              </p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="gradViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1b4332" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#1b4332" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradEnq" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#b45309" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#b45309" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="views"
                    name="Page Views"
                    stroke="#1b4332"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#gradViews)"
                  />
                  <Area
                    type="monotone"
                    dataKey="enquiries"
                    name="Enquiries"
                    stroke="#b45309"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#gradEnq)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <h2 className="text-base font-semibold text-neutral-900">
                Enquiry Pipeline
              </h2>
              <p className="text-xs text-neutral-500">Breakdown by status</p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={statusBreakdown.map((s) => ({
                    name: s.status.replace("_", " "),
                    count: s.count,
                  }))}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar
                    dataKey="count"
                    name="Enquiries"
                    fill="#1b4332"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Enquiries + Activities */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-base font-semibold text-neutral-900">
              Recent Enquiries
            </h2>
            <Link
              href="/admin/enquiries"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand-primary)] hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {recentEnquiries.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-neutral-500">
                No enquiries received yet.
              </p>
            ) : (
              <ul className="divide-y divide-neutral-100">
                {recentEnquiries.map((e) => (
                  <li
                    key={e._id}
                    className="flex items-start justify-between gap-4 px-6 py-4 hover:bg-neutral-50/70"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-neutral-900">
                        {e.subject}
                      </p>
                      <p className="truncate text-xs text-neutral-500">
                        {e.name} · {e.email}
                      </p>
                      <p className="mt-0.5 text-[11px] text-neutral-400">
                        {formatDateTime(e.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={e.status} />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="flex items-center gap-2 text-base font-semibold text-neutral-900">
              <Activity className="h-4 w-4 text-[var(--brand-primary)]" />
              Recent Activity
            </h2>
          </CardHeader>
          <CardContent className="p-0">
            {recentActivities.length === 0 ? (
              <p className="px-6 py-10 text-center text-sm text-neutral-500">
                No activity recorded yet.
              </p>
            ) : (
              <ul className="divide-y divide-neutral-100">
                {recentActivities.map((act) => (
                  <li
                    key={act._id}
                    className="flex items-start justify-between gap-3 px-6 py-3.5"
                  >
                    <div className="min-w-0">
                      <p className="text-sm text-neutral-800">{act.summary}</p>
                      <p className="text-xs text-neutral-500">
                        {act.actorName} ·{" "}
                        <span className="capitalize">{act.entityType}</span>
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-neutral-400">
                      {formatDateTime(act.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
