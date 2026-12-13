import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { OrderActions } from "@/components/orders/order-actions"
import {
  OrderPaymentBadge,
  OrderStatusBadge,
  orderStatusLabels,
} from "@/components/orders/order-status-badge"
import { ButtonLink } from "@/components/ui/button-link"
import { ApiError, formatPrice, type ApiOrder } from "@/lib/api"
import { formatDate, orderNumber } from "@/lib/format"
import { getOrder } from "@/lib/server-api"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "Order details" }

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const user = await requireRole(
    ["customer", "vendor", "admin"],
    `/orders/${id}`
  )

  let order: ApiOrder
  try {
    order = await getOrder(id)
  } catch (caught) {
    if (caught instanceof ApiError && (caught.status === 403 || caught.status === 404)) {
      notFound()
    }

    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16">
        <h1 className="text-2xl font-semibold">Could not load this order</h1>
        <p className="mt-2 text-muted-foreground">
          Is pizzonic-server running on port 8000?
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/orders" variant="outline">
            My Orders
          </ButtonLink>
          <ButtonLink href="/menu">Explore Pizza Menu</ButtonLink>
        </div>
      </div>
    )
  }

  const roleLabel = user.role[0].toUpperCase() + user.role.slice(1)
  const history = [...order.history].sort(
    (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime()
  )

  return (
    <DashboardShell
      role={roleLabel}
      title={`Order ${orderNumber(order.id)}`}
      description={`Placed ${formatDate(order.createdAt)} · delivery on ${formatDate(order.deliveryDate)}.`}
      actions={
        <>
          <OrderStatusBadge status={order.status} className="px-3 py-1.5 text-sm" />
          <OrderPaymentBadge
            paymentMethod={order.paymentMethod}
            paymentStatus={order.paymentStatus}
          />
          {user.role === "customer" ? (
            <ButtonLink href="/orders" variant="outline">
              All orders
            </ButtonLink>
          ) : null}
        </>
      }
    >
      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <section className="rounded-xl border bg-card p-6 shadow-sm">
            <h2 className="font-medium">Items</h2>
            <ul className="mt-4 divide-y">
              {order.items.map((item) => (
                <li
                  key={item.pizzaId}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {item.quantity} × {formatPrice(item.price)}
                    </p>
                  </div>
                  <span className="font-medium">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-between border-t pt-4 font-semibold">
              <span>Total</span>
              <span className="text-brand">{formatPrice(order.total)}</span>
            </div>
          </section>

          <section className="rounded-xl border bg-card p-6 shadow-sm">
            <h2 className="font-medium">Delivery</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Date</dt>
                <dd>{formatDate(order.deliveryDate)}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Address</dt>
                <dd>{order.address}</dd>
              </div>
              {order.phone ? (
                <div>
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd>{order.phone}</dd>
                </div>
              ) : null}
              {order.notes ? (
                <div>
                  <dt className="text-muted-foreground">Notes</dt>
                  <dd>{order.notes}</dd>
                </div>
              ) : null}
            </dl>
          </section>

          <section className="rounded-xl border bg-card p-6 shadow-sm">
            <h2 className="font-medium">Status history</h2>
            <ol className="mt-4 space-y-3">
              {history.map((entry, index) => (
                <li key={`${entry.status}-${entry.at}-${index}`} className="flex gap-3 text-sm">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-highlight" />
                  <div>
                    <p className="font-medium">
                      {orderStatusLabels[entry.status]}
                    </p>
                    <p className="text-muted-foreground">
                      {formatDate(entry.at)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-xl border bg-card p-6 shadow-sm">
            <h2 className="font-medium">Actions</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {user.role === "customer"
                ? "You can cancel while the restaurant has not accepted the order."
                : "Move the order through preparation and delivery."}
            </p>
            <div className="mt-4">
              <OrderActions
                orderId={order.id}
                status={order.status}
                role={user.role}
              />
            </div>
          </section>

          {user.role !== "customer" ? (
            <section className="rounded-xl border bg-card p-6 shadow-sm">
              <h2 className="font-medium">Customer</h2>
              <p className="mt-3 font-medium">{order.customerName}</p>
              <p className="text-sm text-muted-foreground">
                {order.customerEmail}
              </p>
              {order.phone ? (
                <p className="mt-1 text-sm text-muted-foreground">
                  {order.phone}
                </p>
              ) : null}
            </section>
          ) : null}

          <section className="rounded-xl border bg-card p-6 shadow-sm">
            <h2 className="font-medium">Need help?</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              If something goes wrong with this order, contact the restaurant
              through the details on the menu page.
            </p>
            <div className="mt-4">
              <ButtonLink href="/menu" variant="outline" size="sm">
                Back to the menu
              </ButtonLink>
            </div>
          </section>
        </aside>
      </div>
    </DashboardShell>
  )
}
