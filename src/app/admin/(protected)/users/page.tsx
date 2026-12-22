import { redirect } from "next/navigation";
import { getSessionFromCookies, hasRole } from "@/lib/auth";
import { UsersManager } from "@/components/admin/managers/UsersManager";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await getSessionFromCookies();
  if (!session) redirect("/admin/login");
  if (!hasRole(session.role, "admin")) redirect("/admin/dashboard");
  return <UsersManager currentRole={session.role} />;
}
