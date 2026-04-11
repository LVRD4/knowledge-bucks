type Status = "pending" | "approved" | "denied";

interface StatusBadgeProps {
  status: Status;
}

const styles: Record<Status, string> = {
  pending: "border border-warning/20 bg-warning/10 text-warning",
  approved: "border border-success/20 bg-success/10 text-success",
  denied: "border border-destructive/20 bg-destructive/10 text-destructive",
};

const labels: Record<Status, string> = {
  pending: "Pending",
  approved: "Approved",
  denied: "Denied",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
