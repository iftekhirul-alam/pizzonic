import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { OrderActions } from "@/components/orders/order-actions"
import {
  OrderPaymentBadge,
  OrderStatusBadge,
} from "@/components/orders/order-status-badge"
import { ButtonLink } from "@/components/ui/button-link"
import { formatPrice, type ApiOrder, type OrderStatus } from "@/lib/api"
import { formatDate, orderNumber } from "@/lib/format"
import { getOrders } from "@/lib/server-api"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "Orders" }

const statusOrder: OrderStatus[] = [
  "pending",
  "accepted",
  "preparing",
  "out_for_delivery",
  "delivered",
  "rejected",
  "cancelled",
]

export default async function VendorOrdersPage() {
  await requireRole(["vendor"], "/vendor/orders")

  let orders: ApiOrder[] = []
  let loadError = false

  try {
    orders = await getOrders()
  } catch {
    loadError = true
  }

  orders.sort(
    (a, b) =>
      statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status) ||
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )

  const pending = orders.filter((order) => order.status === "pending").length

  return (
    <DashboardShell
      role="Vendor"
      title="Incoming orders"
      description={
        pending > 0
          ? `${pending} order${pending === 1 ? "" : "s"} waiting for your decision.`
          : "Accept new orders and move accepted ones through preparation and delivery."
      }
      actions={
        <ButtonLink href="/vendor/menu" variant="outline">
          Menu manager
        </ButtonLink>
      }
    >
      {loadError ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          Could not load orders. Is pizzonic-server running on port 8000?
        </p>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <p className="font-medium">No orders yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Orders for your restaurant will appear here as soon as customers
            check out.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li
              key={order.id}
              className="rounded-xl border bg-card p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-medium">{orderNumber(order.id)}</h2>
                    <OrderStatusBadge status={order.status} />
                    <OrderPaymentBadge
                      paymentMethod={order.paymentMethod}
                      paymentStatus={order.paymentStatus}
                    />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {order.customerName} · {order.customerEmail}
                  </p>
                </div>
                <span className="font-semibold text-brand">
                  {formatPrice(order.total)}
                </span>
              </div>

              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-muted-foreground uppercase">
                    Delivery
                  </dt>
                  <dd>{formatDate(order.deliveryDate)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground uppercase">
                    Address
                  </dt>
                  <dd>{order.address}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground uppercase">
                    Phone
                  </dt>
                  <dd>{order.phone || "Not provided"}</dd>
                </div>
              </dl>

              <p className="mt-4 text-sm">
                {order.items
                  .map((item) => `${item.quantity}× ${item.name}`)
                  .join(", ")}
              </p>

              {order.notes ? (
                <p className="mt-2 rounded-md bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
                  {order.notes}
                </p>
              ) : null}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <OrderActions
                  orderId={order.id}
                  status={order.status}
                  role="vendor"
                />
                <ButtonLink
                  href={`/orders/${order.id}`}
                  variant="ghost"
                  size="sm"
                >
                  Details
                </ButtonLink>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashboardShell>
  )
}
