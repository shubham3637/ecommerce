import { Badge } from "@/components/ui/Badge";

export function StatusBadge({ status }: { status: string }) {
  const s = status.toLowerCase();
  if (s === "published" || s === "active" || s === "resolved") {
    return (
      <Badge variant="success" className="capitalize">
        {status.replace(/_/g, " ")}
      </Badge>
    );
  }
  if (s === "new" || s === "in_progress") {
    return (
      <Badge variant={s === "new" ? "info" : "warning"} className="capitalize">
        {status.replace(/_/g, " ")}
      </Badge>
    );
  }
  if (s === "draft" || s === "inactive" || s === "closed") {
    return (
      <Badge variant="neutral" className="capitalize">
        {status.replace(/_/g, " ")}
      </Badge>
    );
  }
  return <Badge className="capitalize">{status.replace(/_/g, " ")}</Badge>;
}
