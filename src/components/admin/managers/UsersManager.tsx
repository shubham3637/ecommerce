"use client";

import * as React from "react";
import { Pencil, Plus, Shield, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/admin/Modal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { EmptyState } from "@/components/common/EmptyState";
import { TableSkeleton } from "@/components/common/LoadingSkeleton";
import { apiFetch } from "@/hooks/useAdminApi";
import { formatDate } from "@/lib/utils/format";
import type { AdminRole, UserRole } from "@/types";

interface UserRow {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  status: "active" | "inactive";
  notes: string;
  createdAt: string;
}

interface AdminRow {
  _id: string;
  name: string;
  email: string;
  role: AdminRole;
  status: "active" | "inactive";
  lastLoginAt?: string | null;
}

export function UsersManager({ currentRole }: { currentRole: AdminRole }) {
  const [tab, setTab] = React.useState<"users" | "admins">("users");
  const [users, setUsers] = React.useState<UserRow[]>([]);
  const [admins, setAdmins] = React.useState<AdminRow[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [userModal, setUserModal] = React.useState(false);
  const [editingUser, setEditingUser] = React.useState<UserRow | null>(null);
  const [uForm, setUForm] = React.useState({
    name: "",
    email: "",
    phone: "",
    role: "customer" as UserRole,
    status: "active" as "active" | "inactive",
    notes: "",
  });

  const [adminModal, setAdminModal] = React.useState(false);
  const [editingAdmin, setEditingAdmin] = React.useState<AdminRow | null>(null);
  const [aForm, setAForm] = React.useState({
    name: "",
    email: "",
    password: "",
    role: "editor" as AdminRole,
    status: "active" as "active" | "inactive",
  });

  const [saving, setSaving] = React.useState(false);
  const [deleteInfo, setDeleteInfo] = React.useState<{
    kind: "user" | "admin";
    id: string;
    label: string;
  } | null>(null);

  const isSuperAdmin = currentRole === "super_admin";

  const load = React.useCallback(async () => {
    setLoading(true);
    const [uRes, aRes] = await Promise.all([
      apiFetch<UserRow[]>("/api/users?limit=50"),
      apiFetch<AdminRow[]>("/api/admins"),
    ]);
    if (uRes.success && uRes.data) setUsers(uRes.data);
    if (aRes.success && aRes.data) setAdmins(aRes.data);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    const id = setTimeout(() => {
      void load();
    }, 0);
    return () => clearTimeout(id);
  }, [load]);

  const saveUser = async () => {
    setSaving(true);
    const res = await apiFetch(
      editingUser ? `/api/users/${editingUser._id}` : "/api/users",
      {
        method: editingUser ? "PATCH" : "POST",
        body: JSON.stringify(uForm),
      }
    );
    setSaving(false);
    if (!res.success) {
      toast.error(res.error || "Failed to save user");
      return;
    }
    toast.success(editingUser ? "User updated" : "User created");
    setUserModal(false);
    load();
  };

  const saveAdmin = async () => {
    setSaving(true);
    const res = await apiFetch(
      editingAdmin ? `/api/admins/${editingAdmin._id}` : "/api/admins",
      {
        method: editingAdmin ? "PATCH" : "POST",
        body: JSON.stringify(aForm),
      }
    );
    setSaving(false);
    if (!res.success) {
      toast.error(res.error || "Failed to save admin");
      return;
    }
    toast.success(editingAdmin ? "Admin updated" : "Admin created");
    setAdminModal(false);
    load();
  };

  const confirmDelete = async () => {
    if (!deleteInfo) return;
    setSaving(true);
    const url =
      deleteInfo.kind === "user"
        ? `/api/users/${deleteInfo.id}`
        : `/api/admins/${deleteInfo.id}`;
    const res = await apiFetch(url, { method: "DELETE" });
    setSaving(false);
    if (!res.success) toast.error(res.error || "Delete failed");
    else {
      toast.success("Record deleted");
      setDeleteInfo(null);
      load();
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
            Users & Access
          </h1>
          <p className="text-sm text-neutral-500">
            Manage customer directory records and role-based administrator accounts.
          </p>
        </div>
        {tab === "users" ? (
          <Button
            onClick={() => {
              setEditingUser(null);
              setUForm({
                name: "",
                email: "",
                phone: "",
                role: "customer",
                status: "active",
                notes: "",
              });
              setUserModal(true);
            }}
          >
            <Plus className="h-4 w-4" /> Add User
          </Button>
        ) : (
          isSuperAdmin && (
            <Button
              onClick={() => {
                setEditingAdmin(null);
                setAForm({
                  name: "",
                  email: "",
                  password: "",
                  role: "editor",
                  status: "active",
                });
                setAdminModal(true);
              }}
            >
              <Plus className="h-4 w-4" /> Add Admin
            </Button>
          )
        )}
      </div>

      <div className="flex gap-2">
        <Button
          variant={tab === "users" ? "primary" : "outline"}
          size="sm"
          onClick={() => setTab("users")}
        >
          <Users className="h-4 w-4" /> Site Users ({users.length})
        </Button>
        <Button
          variant={tab === "admins" ? "primary" : "outline"}
          size="sm"
          onClick={() => setTab("admins")}
        >
          <Shield className="h-4 w-4" /> Administrators ({admins.length})
        </Button>
      </div>

      <Card>
        {loading ? (
          <TableSkeleton />
        ) : tab === "users" ? (
          users.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={<Users className="h-6 w-6" />}
                title="No users yet"
                description="Add customer, member, or subscriber records."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
                  <tr>
                    <th className="px-5 py-3 font-medium">User</th>
                    <th className="px-5 py-3 font-medium">Role</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Added</th>
                    <th className="px-5 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-neutral-50/60">
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-neutral-900">{u.name}</p>
                        <p className="text-xs text-neutral-500">{u.email}</p>
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant="default" className="capitalize">
                          {u.role}
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={u.status} />
                      </td>
                      <td className="px-5 py-3.5 text-xs text-neutral-500">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingUser(u);
                              setUForm({
                                name: u.name,
                                email: u.email,
                                phone: u.phone || "",
                                role: u.role,
                                status: u.status,
                                notes: u.notes || "",
                              });
                              setUserModal(true);
                            }}
                            className="rounded-lg p-1.5 text-neutral-600 hover:bg-neutral-100 cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteInfo({
                                kind: "user",
                                id: u._id,
                                label: u.name,
                              })
                            }
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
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
          )
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-50 text-xs uppercase tracking-wider text-neutral-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Admin</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Last Login</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {admins.map((a) => (
                  <tr key={a._id} className="hover:bg-neutral-50/60">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-neutral-900">{a.name}</p>
                      <p className="text-xs text-neutral-500">{a.email}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="info" className="capitalize">
                        {a.role.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-neutral-500">
                      {formatDate(a.lastLoginAt || undefined)}
                    </td>
                    <td className="px-5 py-3.5">
                      {isSuperAdmin ? (
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAdmin(a);
                              setAForm({
                                name: a.name,
                                email: a.email,
                                password: "",
                                role: a.role,
                                status: a.status,
                              });
                              setAdminModal(true);
                            }}
                            className="rounded-lg p-1.5 text-neutral-600 hover:bg-neutral-100 cursor-pointer"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteInfo({
                                kind: "admin",
                                id: a._id,
                                label: a.email,
                              })
                            }
                            className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-neutral-400">View only</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal
        open={userModal}
        onClose={() => setUserModal(false)}
        title={editingUser ? "Edit User" : "Add User"}
        footer={
          <>
            <Button variant="outline" onClick={() => setUserModal(false)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={saveUser}>
              Save
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Full Name"
            required
            value={uForm.name}
            onChange={(e) => setUForm({ ...uForm, name: e.target.value })}
          />
          <Input
            label="Email"
            type="email"
            required
            value={uForm.email}
            onChange={(e) => setUForm({ ...uForm, email: e.target.value })}
          />
          <Input
            label="Phone"
            value={uForm.phone}
            onChange={(e) => setUForm({ ...uForm, phone: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Role"
              value={uForm.role}
              onChange={(e) =>
                setUForm({ ...uForm, role: e.target.value as UserRole })
              }
            >
              <option value="customer">Customer</option>
              <option value="subscriber">Subscriber</option>
              <option value="member">Member</option>
            </Select>
            <Select
              label="Status"
              value={uForm.status}
              onChange={(e) =>
                setUForm({
                  ...uForm,
                  status: e.target.value as "active" | "inactive",
                })
              }
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </div>
          <Textarea
            label="Notes"
            rows={2}
            value={uForm.notes}
            onChange={(e) => setUForm({ ...uForm, notes: e.target.value })}
          />
        </div>
      </Modal>

      <Modal
        open={adminModal}
        onClose={() => setAdminModal(false)}
        title={editingAdmin ? "Edit Administrator" : "Add Administrator"}
        footer={
          <>
            <Button variant="outline" onClick={() => setAdminModal(false)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={saveAdmin}>
              Save
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Name"
            required
            value={aForm.name}
            onChange={(e) => setAForm({ ...aForm, name: e.target.value })}
          />
          <Input
            label="Email"
            type="email"
            required
            value={aForm.email}
            onChange={(e) => setAForm({ ...aForm, email: e.target.value })}
          />
          <Input
            label={editingAdmin ? "New Password (leave blank to keep)" : "Password"}
            type="password"
            required={!editingAdmin}
            value={aForm.password}
            onChange={(e) => setAForm({ ...aForm, password: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Role"
              value={aForm.role}
              onChange={(e) =>
                setAForm({ ...aForm, role: e.target.value as AdminRole })
              }
            >
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </Select>
            <Select
              label="Status"
              value={aForm.status}
              onChange={(e) =>
                setAForm({
                  ...aForm,
                  status: e.target.value as "active" | "inactive",
                })
              }
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteInfo)}
        onClose={() => setDeleteInfo(null)}
        onConfirm={confirmDelete}
        loading={saving}
        title={`Delete ${deleteInfo?.kind || "record"}`}
        description={`Permanently delete "${deleteInfo?.label}"?`}
      />
    </div>
  );
}
