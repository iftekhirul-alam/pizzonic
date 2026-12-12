import type { OrderStatus } from "@/lib/api"
import { cn } from "@/lib/utils"

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: "Pending",
  accepted: "Accepted",
  preparing: "Preparing",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  rejected: "Rejected",
  cancelled: "Cancelled",
}

const styles: Record<OrderStatus, string> = {
  pending: "border-highlight/40 bg-highlight/10 text-foreground",
  accepted: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  preparing:
    "border-highlight/40 bg-highlight/10 text-foreground",
  out_for_delivery: "border-highlight/40 bg-highlight/10 text-foreground",
  delivered: "border-success/30 bg-success/10 text-success",
  rejected: "border-destructive/30 bg-destructive/10 text-destructive",
  cancelled: "border-border bg-muted text-muted-foreground",
}

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        styles[status],
        className
      )}
    >
      {orderStatusLabels[status]}
    </span>
  )
}
