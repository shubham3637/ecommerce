"use client";

import * as React from "react";
import { Download, Eye, Inbox, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Modal } from "@/components/admin/Modal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Pagination } from "@/components/admin/Pagination";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { TableSkeleton } from "@/components/common/LoadingSkeleton";
import { apiFetch } from "@/hooks/useAdminApi";
import { useDebounce } from "@/hooks/useDebounce";
import { formatDateTime } from "@/lib/utils/format";
import type { EnquiryStatus, PaginationMeta } from "@/types";

interface EnquiryRow {
  _id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  source: string;
  status: EnquiryStatus;
  internalNotes: string;
  createdAt: string;
}

export function EnquiriesManager() {
  const [items, setItems] = React.useState<EnquiryRow[]>([]);
  const [pagination, setPagination] = React.useState<PaginationMeta | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [page, setPage] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [active, setActive] = React.useState<EnquiryRow | null>(null);
  const [editStatus, setEditStatus] = React.useState<EnquiryStatus>("new");
  const [editNotes, setEditNotes] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<EnquiryRow | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const debounced = useDebounce(search, 250);

  const load = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      limit: "15",
    });
    if (debounced) params.set("search", debounced);
    if (statusFilter !== "all") params.set("status", statusFilter);

    const res = await apiFetch<EnquiryRow[]>(`/api/enquiries?${params.toString()}`);
    if (res.success && res.data) {
      setItems(res.data);
      setPagination(res.pagination || null);
    } else toast.error(res.error || "Failed to load enquiries");
    setLoading(false);
  }, [page, debounced, statusFilter]);

  React.useEffect(() => {
    const id = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(id);
  }, [load]);

  const openDetail = (row: EnquiryRow) => {
    setActive(row);
    setEditStatus(row.status);
    setEditNotes(row.internalNotes || "");
  };

  const saveDetail = async () => {
    if (!active) return;
    setSaving(true);
    const res = await apiFetch(`/api/enquiries/${active._id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: editStatus, internalNotes: editNotes }),
    });
    setSaving(false);
    if (!res.success) {
      toast.error(res.error || "Failed to update enquiry");
      return;
    }
    toast.success("Enquiry updated");
    setActive(null);
    load();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await apiFetch(`/api/enquiries/${deleteTarget._id}`, {
      method: "DELETE",
    });
    setDeleting(false);
    if (!res.success) toast.error(res.error || "Delete failed");
    else {
      toast.success("Enquiry deleted");
      setDeleteTarget(null);
      load();
    }
  };

  const exportCsv = () => {
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    const link = document.createElement("a");
    link.href = `/api/enquiries/export?${params.toString()}`;
    link.download = "enquiries.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
            Enquiries
          </h1>
          <p className="text-sm text-neutral-500">
            Review customer messages, track status, add internal notes, and export to CSV.
          </p>
        </div>
        <Button variant="outline" onClick={exportCsv}>
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <Card>
        <div className="flex flex-col gap-3 border-b border-neutral-100 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, or subject..."
              className="h-9 w-full rounded-lg border border-neutral-300 pl-9 pr-3 text-sm focus:border-[var(--brand-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]/20"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-neutral-300 bg-white px-3 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        {loading ? (
          <TableSkeleton />
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Inbox className="h-6 w-6" />}
              title="No enquiries found"
              description="Messages submitted through your contact and product enquiry forms will appear here."
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">Sender</th>
                    <th className="px-5 py-3 font-medium">Subject</th>
                    <th className="px-5 py-3 font-medium">Source</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Received</th>
                    <th className="px-5 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {items.map((row) => (
                    <tr key={row._id} className="hover:bg-neutral-50/60">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-neutral-900">{row.name}</p>
                        <p className="text-xs text-neutral-500">{row.email}</p>
                      </td>
                      <td className="px-5 py-3.5 max-w-xs">
                        <p className="truncate font-medium text-neutral-800">
                          {row.subject}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-neutral-500 capitalize">
                        {row.source}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="px-5 py-3.5 text-xs text-neutral-500">
                        {formatDateTime(row.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openDetail(row)}
                            className="rounded-lg p-1.5 text-neutral-600 hover:bg-neutral-100 cursor-pointer"
                            title="View details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(row)}
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </Card>

      <Modal
        open={Boolean(active)}
        onClose={() => setActive(null)}
        title={active?.subject || "Enquiry Details"}
        description={
          active
            ? `From ${active.name} (${active.email}) · ${formatDateTime(active.createdAt)}`
            : undefined
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setActive(null)}>
              Close
            </Button>
            <Button loading={saving} onClick={saveDetail}>
              Save Updates
            </Button>
          </>
        }
      >
        {active && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 rounded-xl bg-neutral-50 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-neutral-500">Phone</p>
                <p className="font-medium text-neutral-900">
                  {active.phone || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-neutral-500">Source</p>
                <p className="font-medium text-neutral-900 capitalize">
                  {active.source}
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-neutral-500 mb-1.5">
                Message
              </p>
              <div className="rounded-xl border border-neutral-200 bg-white p-4 text-sm leading-relaxed text-neutral-700 whitespace-pre-wrap">
                {active.message}
              </div>
            </div>
            <Select
              label="Status"
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value as EnquiryStatus)}
            >
              <option value="new">New</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </Select>
            <Textarea
              label="Internal Notes"
              rows={3}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              placeholder="Private notes visible only to admins..."
            />
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        loading={deleting}
        title="Delete enquiry"
        description={`Delete enquiry from "${deleteTarget?.name}"?`}
      />
    </div>
  );
}
