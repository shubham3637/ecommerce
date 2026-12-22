import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import Blog from "@/models/Blog";
import {
  BlogEditorClient,
  type BlogFormInitial,
} from "@/components/admin/managers/BlogEditorClient";

export const dynamic = "force-dynamic";

export default async function EditBlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!/^[0-9a-fA-F]{24}$/.test(id)) notFound();

  await connectDB();
  const doc = await Blog.findById(id).lean();
  if (!doc) notFound();

  const initial: BlogFormInitial = JSON.parse(JSON.stringify(doc));
  return <BlogEditorClient initial={initial} />;
}
