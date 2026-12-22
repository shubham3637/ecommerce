import { redirect } from "next/navigation";
import { getSessionFromCookies } from "@/lib/auth";
import { getWebsiteSettings } from "@/services/settings";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSessionFromCookies();
  if (!session) {
    redirect("/admin/login");
  }

  const { settings } = await getWebsiteSettings();

  return (
    <AdminShell session={session} siteName={settings.siteName}>
      {children}
    </AdminShell>
  );
}
