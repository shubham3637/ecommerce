import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Page from "@/models/Page";
import { PageEditorClient, type PageFormData } from "@/components/admin/PageEditorClient";

export const dynamic = "force-dynamic";

export default async function EditAdminPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[0-9a-fA-F]{24}$/.test(id)) notFound();

  await connectDB();
  const doc = await Page.findById(id).lean();
  if (!doc) notFound();

  const initial: PageFormData = JSON.parse(JSON.stringify(doc));
  return <PageEditorClient initial={initial} />;
}
