import type { ApiAdminUser, ApiOrder, ApiPizza, ApiTransaction } from "@/lib/api"
import { formatDate, orderNumber } from "@/lib/format"

export type DonutDatum = {
  name: string
  value: number
  color?: string
}

export type SeriesDatum = {
  label: string
  value: number
  color?: string
}

const CHART_PALETTE = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
]

export function chartColor(index: number): string {
  return CHART_PALETTE[index % CHART_PALETTE.length]
}

/** Order count breakdown for donut or pipeline bar charts. */
export function buildOrderStatusBreakdown(orders: ApiOrder[]): DonutDatum[] {
  const counts = {
    pending: 0,
    inProgress: 0,
    delivered: 0,
    closed: 0,
  }

  for (const order of orders) {
    if (order.status === "pending") {
      counts.pending += 1
    } else if (
      order.status === "accepted" ||
      order.status === "preparing" ||
      order.status === "out_for_delivery"
    ) {
      counts.inProgress += 1
    } else if (order.status === "delivered") {
      counts.delivered += 1
    } else {
      counts.closed += 1
    }
  }

  return [
    { name: "Pending", value: counts.pending, color: "var(--chart-2)" },
    { name: "In progress", value: counts.inProgress, color: "var(--chart-1)" },
    { name: "Delivered", value: counts.delivered, color: "var(--chart-3)" },
    {
      name: "Cancelled / Rejected",
      value: counts.closed,
      color: "var(--chart-5)",
    },
  ]
}

/** Recent individual non-cancelled customer orders for a spend bar chart. */
export function buildCustomerSpendSeries(
  orders: ApiOrder[],
  limit = 8
): SeriesDatum[] {
  return [...orders]
    .filter(
      (order) => order.status !== "cancelled" && order.status !== "rejected"
    )
    .slice(0, limit)
    .reverse()
    .map((order) => ({
      label: orderNumber(order.id),
      value: Math.round(order.total * 100) / 100,
    }))
}

/** Daily non-cancelled vendor order revenue trend ordered chronologically. */
export function buildDailyOrderRevenueSeries(
  orders: ApiOrder[],
  limitDays = 10
): SeriesDatum[] {
  const byDay = new Map<string, { label: string; total: number }>()

  const chronological = [...orders]
    .filter(
      (order) => order.status !== "cancelled" && order.status !== "rejected"
    )
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )

  for (const order of chronological) {
    const key = order.createdAt.slice(0, 10)
    const current = byDay.get(key)
    const nextTotal =
      Math.round(((current?.total ?? 0) + order.total) * 100) / 100
    byDay.set(key, {
      label: current?.label ?? formatDate(order.createdAt),
      total: nextTotal,
    })
  }

  return [...byDay.values()].slice(-limitDays).map((entry) => ({
    label: entry.label,
    value: entry.total,
  }))
}

/** Vendor or platform menu status breakdown. */
export function buildMenuStatusBreakdown(pizzas: ApiPizza[]): DonutDatum[] {
  let approvedLive = 0
  let approvedHidden = 0
  let pending = 0
  let rejected = 0

  for (const pizza of pizzas) {
    if (pizza.status === "pending") {
      pending += 1
    } else if (pizza.status === "rejected") {
      rejected += 1
    } else if (pizza.isAvailable) {
      approvedLive += 1
    } else {
      approvedHidden += 1
    }
  }

  return [
    { name: "Live", value: approvedLive, color: "var(--chart-3)" },
    { name: "Pending review", value: pending, color: "var(--chart-2)" },
    { name: "Unavailable", value: approvedHidden, color: "var(--chart-4)" },
    { name: "Rejected", value: rejected, color: "var(--chart-1)" },
  ]
}

/** Admin user account distribution across roles. */
export function buildUserRoleBreakdown(users: ApiAdminUser[]): DonutDatum[] {
  let customers = 0
  let vendors = 0
  let admins = 0

  for (const user of users) {
    if (user.role === "admin") {
      admins += 1
    } else if (user.roles.includes("vendor")) {
      vendors += 1
    } else {
      customers += 1
    }
  }

  return [
    { name: "Customers", value: customers, color: "var(--chart-2)" },
    { name: "Vendors", value: vendors, color: "var(--chart-1)" },
    { name: "Admins", value: admins, color: "var(--chart-3)" },
  ]
}

/** Daily subscription revenue trend from verified Stripe transactions. */
export function buildSubscriptionRevenueSeries(
  transactions: ApiTransaction[],
  limitDays = 10
): SeriesDatum[] {
  const byDay = new Map<string, { label: string; total: number }>()

  const chronological = [...transactions]
    .filter((tx) => tx.status === "succeeded")
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )

  for (const tx of chronological) {
    const key = tx.createdAt.slice(0, 10)
    const current = byDay.get(key)
    const nextTotal = Math.round(((current?.total ?? 0) + tx.amount) * 100) / 100
    byDay.set(key, {
      label: current?.label ?? formatDate(tx.createdAt),
      total: nextTotal,
    })
  }

  return [...byDay.values()].slice(-limitDays).map((entry) => ({
    label: entry.label,
    value: entry.total,
  }))
}
