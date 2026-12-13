import type { Metadata } from "next"

import {
  ActivityBarChart,
  StatusDonutChart,
} from "@/components/dashboard/dashboard-charts"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { OrderStatusBadge } from "@/components/orders/order-status-badge"
import { ButtonLink } from "@/components/ui/button-link"
import { VendorApplicationForm } from "@/components/vendor/vendor-application-form"
import {
  ACTIVE_ORDER_STATUSES,
  formatPrice,
  type ApiOrder,
  type ApiVendorApplication,
} from "@/lib/api"
import {
  buildCustomerSpendSeries,
  buildOrderStatusBreakdown,
} from "@/lib/dashboard-metrics"
import { formatDate, orderNumber } from "@/lib/format"
import { getOrders, getOwnVendorApplication } from "@/lib/server-api"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "Customer Dashboard" }

export default async function CustomerDashboardPage() {
  const user = await requireRole(["customer"], "/dashboard")

  let application: ApiVendorApplication | null = null
  let orders: ApiOrder[] = []

  try {
    application = await getOwnVendorApplication()
  } catch {
    // The form still renders; submitting will surface a clearer error.
  }

  try {
    orders = await getOrders()
  } catch {
    // The dashboard still works; the order count simply stays empty.
  }

  const active = orders.filter((order) =>
    ACTIVE_ORDER_STATUSES.includes(order.status)
  )
  const delivered = orders.filter((order) => order.status === "delivered")
  const spent = Math.round(
    orders
      .filter(
        (order) =>
          order.status !== "rejected" && order.status !== "cancelled"
      )
      .reduce((sum, order) => sum + order.total, 0) * 100
  ) / 100
  const recent = orders.slice(0, 4)

  return (
    <DashboardShell
      role="Customer"
      title={`Welcome back, ${user.name.split(" ")[0]}`}
      description="Your orders, delivery addresses and favourites in one place."
      actions={
        <>
          <ButtonLink href="/menu">Browse menu</ButtonLink>
          <ButtonLink href="/orders" variant="outline">
            All orders
          </ButtonLink>
          {application?.status !== "pending" &&
          application?.status !== "approved" ? (
            <ButtonLink href="#become-vendor" variant="outline">
              Become a vendor
            </ButtonLink>
          ) : null}
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Orders" value={String(orders.length)} />
        <Stat
          label="In progress"
          value={String(active.length)}
          highlight={active.length > 0}
        />
        <Stat label="Delivered" value={String(delivered.length)} />
        <Stat label="Total spent" value={formatPrice(spent)} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <StatusDonutChart
          title="Order status mix"
          description="Breakdown of your active, delivered and closed orders."
          data={buildOrderStatusBreakdown(orders)}
          emptyMessage="Place your first pizza order to see status analytics."
        />
        <ActivityBarChart
          title="Recent order spend"
          description="Totals for your latest completed and active orders."
          data={buildCustomerSpendSeries(orders)}
          valueKind="currency"
          emptyMessage="No active or delivered orders to chart yet."
        />
      </div>

      {active.length > 0 ? (
        <section className="mt-8">
          <h2 className="font-medium">On the way</h2>
          <ul className="mt-3 space-y-3">
            {active.map((order) => (
              <li
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-card p-4 shadow-sm"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{orderNumber(order.id)}</p>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Delivery {formatDate(order.deliveryDate)} ·{" "}
                    {order.items
                      .map((item) => `${item.quantity}× ${item.name}`)
                      .join(", ")}
                  </p>
                </div>
                <ButtonLink
                  href={`/orders/${order.id}`}
                  variant="outline"
                  size="sm"
                >
                  Track order
                </ButtonLink>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-medium">Recent orders</h2>
          {orders.length > 0 ? (
            <ButtonLink href="/orders" variant="ghost" size="sm">
              View all
            </ButtonLink>
          ) : null}
        </div>

        {orders.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed p-8 text-center">
            <p className="font-medium">No orders yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Pick a pizza, choose a delivery date and your order will show up
              here.
            </p>
            <div className="mt-4 flex justify-center">
              <ButtonLink href="/menu" size="sm">
                Browse the menu
              </ButtonLink>
            </div>
          </div>
        ) : (
          <ul className="mt-3 divide-y rounded-xl border bg-card shadow-sm">
            {recent.map((order) => (
              <li
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-medium">
                      {orderNumber(order.id)}
                    </p>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {formatDate(order.createdAt)} ·{" "}
                    {order.items
                      .map((item) => `${item.quantity}× ${item.name}`)
                      .join(", ")}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-brand">
                    {formatPrice(order.total)}
                  </span>
                  <ButtonLink
                    href={`/orders/${order.id}`}
                    variant="outline"
                    size="sm"
                  >
                    View
                  </ButtonLink>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        id="become-vendor"
        className="mt-8 scroll-mt-24 rounded-xl border bg-card p-6 shadow-sm"
      >
        <h2 className="font-medium">Become a vendor</h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Own a restaurant? Fill in your kitchen details below. An admin reviews
          every request, and once approved you can publish pizzas and accept
          orders right away.
        </p>
        <div className="mt-5">
          <VendorApplicationForm application={application} />
        </div>
      </section>
    </DashboardShell>
  )
}

function Stat({
  label,
  value,
  highlight = false,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-sm">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
      <p className={highlight ? "mt-1 font-semibold text-brand" : "mt-1 font-semibold"}>
        {value}
      </p>
    </div>
  )
}
