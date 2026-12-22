import { connectDB } from "@/lib/mongodb";
import ActivityLog from "@/models/ActivityLog";
import type { SessionPayload } from "@/types";

interface LogActivityInput {
  session?: SessionPayload | null;
  action: "create" | "update" | "delete" | "publish" | "login" | "logout" | "export";
  entityType: string;
  entityId?: string;
  summary: string;
  metadata?: Record<string, unknown>;
}

export async function logActivity(input: LogActivityInput): Promise<void> {
  try {
    await connectDB();
    await ActivityLog.create({
      actorId: input.session?.id || null,
      actorName: input.session?.name || "System",
      actorEmail: input.session?.email || "",
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId || "",
      summary: input.summary,
      metadata: input.metadata || {},
    });
  } catch (err) {
    console.error("[ActivityLog] Failed to record activity:", err);
  }
}
