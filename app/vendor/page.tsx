import type { Metadata } from "next"

import {
  RevenueAreaChart,
  StatusDonutChart,
} from "@/components/dashboard/dashboard-charts"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { OrderStatusBadge } from "@/components/orders/order-status-badge"
import { SubscriptionPanel } from "@/components/vendor/subscription-panel"
import { VendorProfileForm } from "@/components/vendor/vendor-profile-form"
import { ButtonLink } from "@/components/ui/button-link"
import {
  formatPrice,
  type ApiOrder,
  type ApiPizza,
  type ApiVendorProfile,
} from "@/lib/api"
import {
  buildDailyOrderRevenueSeries,
  buildMenuStatusBreakdown,
} from "@/lib/dashboard-metrics"
import { formatDate, orderNumber } from "@/lib/format"
import {
  getOrders,
  getVendorPizzas,
  getVendorProfile,
} from "@/lib/server-api"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "Vendor Dashboard" }

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? ""
}

export default async function VendorDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{
    checkout?: string | string[]
    session_id?: string | string[]
  }>
}) {
  const user = await requireRole(["vendor"], "/vendor")
  const params = await searchParams
  const checkoutStatus = first(params.checkout)
  const sessionId = first(params.session_id)

  let profile: ApiVendorProfile | null = null
  let pizzas: ApiPizza[] = []
  let orders: ApiOrder[] = []
  let loadError = false

  try {
    const [loadedProfile, loadedPizzas, loadedOrders] = await Promise.all([
      getVendorProfile(),
      getVendorPizzas(),
      getOrders(),
    ])
    profile = loadedProfile
    pizzas = loadedPizzas
    orders = loadedOrders
  } catch {
    loadError = true
  }

  const pendingOrders = orders.filter((order) => order.status === "pending").length
  const acceptedOrders = orders.filter(
    (order) => order.status === "accepted"
  ).length
  const activeItems = pizzas.filter(
    (pizza) => pizza.status === "approved" && pizza.isAvailable
  ).length
  const countedItems = pizzas.filter(
    (pizza) => pizza.status !== "rejected"
  ).length

  return (
    <DashboardShell
      role="Vendor"
      title={`Welcome, ${user.name.split(" ")[0]}`}
      description="Run your restaurant: keep the menu current and choose the plan that fits."
      actions={
        <>
          <ButtonLink href="/vendor/menu">Manage menu</ButtonLink>
          <ButtonLink href="/vendor/orders" variant="outline">
            Orders{pendingOrders > 0 ? ` (${pendingOrders})` : ""}
          </ButtonLink>
        </>
      }
    >
      {loadError || !profile ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          Could not load your restaurant profile. Is pizzonic-server running on
          port 8000?
        </p>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <Stat label="Menu items" value={String(pizzas.length)} />
            <Stat
              label="Active items"
              value={String(activeItems)}
              highlight={activeItems > 0}
            />
            <Stat
              label="Pending orders"
              value={String(pendingOrders)}
              highlight={pendingOrders > 0}
            />
            <Stat label="Accepted orders" value={String(acceptedOrders)} />
            <Stat
              label="Plan"
              value={profile.plan === "premium" ? "Premium" : "Free"}
              highlight={profile.plan === "premium"}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <RevenueAreaChart
              title="Order revenue trend"
              description="Daily sales from active and completed kitchen orders."
              data={buildDailyOrderRevenueSeries(orders)}
              emptyMessage="Revenue trend appears once customers place orders."
            />
            <StatusDonutChart
              title="Menu item breakdown"
              description="Live items vs submissions awaiting review or paused."
              data={buildMenuStatusBreakdown(pizzas)}
              emptyMessage="Add your first pizza to track menu status."
            />
          </div>

          <div id="subscription" className="scroll-mt-24">
            <SubscriptionPanel
              profile={profile}
              menuCount={countedItems}
              checkoutStatus={checkoutStatus}
              sessionId={sessionId}
            />
          </div>

          <section className="rounded-xl border bg-card p-6 shadow-sm">
            <h2 className="font-medium">Restaurant profile</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              These details are shown next to your pizzas.
            </p>
            <div className="mt-5">
              <VendorProfileForm profile={profile} />
            </div>
          </section>

          <section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-medium">Latest orders</h2>
              <ButtonLink href="/vendor/orders" variant="outline" size="sm">
                All orders
              </ButtonLink>
            </div>

            {orders.length === 0 ? (
              <div className="mt-3 rounded-xl border border-dashed p-8 text-center">
                <p className="font-medium">No orders yet</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Orders for your restaurant will appear here as soon as
                  customers check out.
                </p>
              </div>
            ) : (
              <ul className="mt-3 divide-y rounded-xl border bg-card shadow-sm">
                {orders.slice(0, 4).map((order) => (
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
                        {order.customerName} · delivery{" "}
                        {formatDate(order.deliveryDate)} ·{" "}
                        {order.items
                          .map((item) => `${item.quantity}× ${item.name}`)
                          .join(", ")}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-brand">
                      {formatPrice(order.total)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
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
      <p
        className={
          highlight
            ? "mt-1 truncate font-semibold text-highlight"
            : "mt-1 truncate font-semibold"
        }
      >
        {value}
      </p>
    </div>
  )
}
