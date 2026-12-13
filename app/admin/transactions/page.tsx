import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { OrderActions } from "@/components/orders/order-actions"
import {
  OrderPaymentBadge,
  OrderStatusBadge,
} from "@/components/orders/order-status-badge"
import { ButtonLink } from "@/components/ui/button-link"
import { formatPrice, type ApiOrder } from "@/lib/api"
import { formatDate, orderNumber } from "@/lib/format"
import { getOrders } from "@/lib/server-api"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "Transactions" }

export default async function AdminTransactionsPage() {
  await requireRole(["admin"], "/admin/transactions")

  let orders: ApiOrder[] = []
  let loadError = false

  try {
    orders = await getOrders()
  } catch {
    loadError = true
  }

  const settled = orders.filter(
    (order) => order.status !== "rejected" && order.status !== "cancelled"
  )
  const gross = Math.round(
    settled.reduce((sum, order) => sum + order.total, 0) * 100
  ) / 100
  const pending = orders.filter((order) => order.status === "pending").length
  const delivered = orders.filter((order) => order.status === "delivered").length

  return (
    <DashboardShell
      role="Admin"
      title="Platform transactions"
      description="Every order across every vendor, with its value and current state."
      actions={
        <ButtonLink href="/admin/users" variant="outline">
          Manage users
        </ButtonLink>
      }
    >
      {loadError ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          Could not load transactions. Is pizzonic-server running on port 8000?
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Orders" value={String(orders.length)} />
            <Stat label="Gross value" value={formatPrice(gross)} />
            <Stat label="Pending" value={String(pending)} />
            <Stat label="Delivered" value={String(delivered)} />
          </div>

          {orders.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed p-10 text-center">
              <p className="font-medium">No transactions yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Orders will appear here as soon as customers start checking out.
              </p>
              <div className="mt-5 flex justify-center">
                <ButtonLink href="/menu" variant="outline">
                  Browse the menu
                </ButtonLink>
              </div>
            </div>
          ) : (
            <div className="mt-8 overflow-x-auto rounded-xl border bg-card shadow-sm">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="border-b bg-muted/50 text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium">Order</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Items</th>
                    <th className="px-4 py-3 font-medium">Delivery</th>
                    <th className="px-4 py-3 text-right font-medium">Total</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {orders.map((order) => (
                    <tr key={order.id} className="align-top">
                      <td className="px-4 py-3">
                        <p className="font-medium">{orderNumber(order.id)}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(order.createdAt)}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p>{order.customerName}</p>
                        <p className="text-xs text-muted-foreground">
                          {order.customerEmail}
                        </p>
                      </td>
                      <td className="max-w-56 px-4 py-3">
                        {order.items
                          .map((item) => `${item.quantity}× ${item.name}`)
                          .join(", ")}
                      </td>
                      <td className="px-4 py-3">
                        {formatDate(order.deliveryDate)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium">
                        {formatPrice(order.total)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1.5">
                          <OrderStatusBadge status={order.status} />
                          <OrderPaymentBadge
                            paymentMethod={order.paymentMethod}
                            paymentStatus={order.paymentStatus}
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <OrderActions
                          orderId={order.id}
                          status={order.status}
                          role="admin"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="mt-4 text-xs text-muted-foreground">
            Gross value excludes rejected and cancelled orders. Card payments
            are processed through Stripe Checkout; cash orders are collected on
            delivery.
          </p>
        </>
      )}
    </DashboardShell>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  )
}
