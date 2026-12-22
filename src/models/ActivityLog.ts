import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IActivityLog extends Document {
  actorId?: Types.ObjectId | null;
  actorName: string;
  actorEmail: string;
  action: "create" | "update" | "delete" | "publish" | "login" | "logout" | "export";
  entityType: string;
  entityId: string;
  summary: string;
  metadata: Record<string, unknown>;
  createdAt: Date;
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    actorId: { type: Schema.Types.ObjectId, ref: "Admin", default: null },
    actorName: { type: String, default: "System" },
    actorEmail: { type: String, default: "" },
    action: {
      type: String,
      enum: ["create", "update", "delete", "publish", "login", "logout", "export"],
      required: true,
      index: true,
    },
    entityType: { type: String, required: true, index: true },
    entityId: { type: String, default: "" },
    summary: { type: String, required: true },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ActivityLogSchema.index({ createdAt: -1 });

const ActivityLog: Model<IActivityLog> =
  mongoose.models.ActivityLog ||
  mongoose.model<IActivityLog>("ActivityLog", ActivityLogSchema);

export default ActivityLog;
