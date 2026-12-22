import { redirect } from "next/navigation";
import { getSessionFromCookies, hasRole } from "@/lib/auth";
import { SettingsManager } from "@/components/admin/managers/SettingsManager";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getSessionFromCookies();
  if (!session) redirect("/admin/login");
  if (!hasRole(session.role, "admin")) redirect("/admin/dashboard");
  return <SettingsManager />;
}
