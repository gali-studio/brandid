import { cn } from "@/lib/utils";

type Status = "draft" | "review" | "approved" | "published";

const statusConfig: Record<Status, { label: string; classes: string }> = {
  draft: { label: "Brouillon", classes: "bg-muted text-muted-foreground" },
  review: { label: "En revue", classes: "bg-info/15 text-info" },
  approved: { label: "Approuvé", classes: "bg-success/15 text-success" },
  published: { label: "Publié", classes: "bg-primary/15 text-primary" },
};

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  const config = statusConfig[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        config.classes,
        className
      )}
    >
      {config.label}
    </span>
  );
};

export default StatusBadge;
export type { Status };
