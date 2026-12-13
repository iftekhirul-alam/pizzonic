import type { Metadata } from "next"
import Link from "next/link"

import {
  DashboardShell,
} from "@/components/dashboard/dashboard-shell"
import {
  OrderPaymentBadge,
  OrderStatusBadge,
} from "@/components/orders/order-status-badge"
import { ButtonLink } from "@/components/ui/button-link"
import { formatPrice, type ApiOrder } from "@/lib/api"
import { formatDate, orderNumber } from "@/lib/format"
import { getOrders } from "@/lib/server-api"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "My Orders" }

export default async function OrdersPage() {
  await requireRole(["customer"], "/orders")

  let orders: ApiOrder[] = []
  let loadError = false

  try {
    orders = await getOrders()
  } catch {
    loadError = true
  }

  return (
    <DashboardShell
      role="Customer"
      title="My orders"
      description="Track active deliveries and look back at everything you have ordered."
      actions={
        <ButtonLink href="/menu" variant="outline">
          Browse menu
        </ButtonLink>
      }
    >
      {loadError ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          Could not load your orders. Is pizzonic-server running on port 8000?
        </p>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <p className="font-medium">No orders yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Pick a pizza, choose a delivery date and your first order will show
            up here.
          </p>
          <div className="mt-5 flex justify-center">
            <ButtonLink href="/menu">Browse the menu</ButtonLink>
          </div>
        </div>
      ) : (
        <ul className="space-y-3">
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
                    Placed {formatDate(order.createdAt)} · delivery{" "}
                    {formatDate(order.deliveryDate)}
                  </p>
                </div>
                <span className="font-semibold text-brand">
                  {formatPrice(order.total)}
                </span>
              </div>

              <p className="mt-3 text-sm">
                {order.items
                  .map((item) => `${item.quantity}× ${item.name}`)
                  .join(", ")}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {order.address}
              </p>

              <div className="mt-4">
                <ButtonLink
                  href={`/orders/${order.id}`}
                  variant="outline"
                  size="sm"
                >
                  View order
                </ButtonLink>
              </div>
            </li>
          ))}
        </ul>
      )}

      {orders.length > 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          Need the full menu?{" "}
          <Link href="/menu" className="underline underline-offset-4">
            Keep browsing
          </Link>
          .
        </p>
      ) : null}
    </DashboardShell>
  )
}
