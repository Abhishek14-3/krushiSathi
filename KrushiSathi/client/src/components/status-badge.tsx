import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: "PENDING" | "APPROVED" | "REJECTED" | "AVAILABLE" | "BOOKED" | "OFFLINE";
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variants = {
    PENDING: { label: "Pending", className: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20" },
    APPROVED: { label: "Approved", className: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20" },
    REJECTED: { label: "Rejected", className: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20" },
    AVAILABLE: { label: "Available", className: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20" },
    BOOKED: { label: "Booked", className: "bg-orange-500/10 text-orange-700 dark:text-orange-400 border-orange-500/20" },
    OFFLINE: { label: "Offline", className: "bg-muted text-muted-foreground border-muted-border" },
  };

  const variant = variants[status];

  return (
    <Badge variant="outline" className={`${variant.className} ${className || ""}`} data-testid={`badge-${status.toLowerCase()}`}>
      {variant.label}
    </Badge>
  );
}
