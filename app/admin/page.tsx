import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import {
  ActivityBarChart,
  RevenueAreaChart,
  StatusDonutChart,
} from "@/components/dashboard/dashboard-charts"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { ButtonLink } from "@/components/ui/button-link"
import {
  formatPrice,
  type ApiAdminUser,
  type ApiPizza,
  type ApiTransaction,
} from "@/lib/api"
import {
  buildMenuStatusBreakdown,
  buildSubscriptionRevenueSeries,
  buildUserRoleBreakdown,
} from "@/lib/dashboard-metrics"
import {
  getAdminTransactions,
  getAdminUsers,
  getAllPizzas,
} from "@/lib/server-api"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "Admin Dashboard" }

export default async function AdminDashboardPage() {
  const user = await requireRole(["admin"], "/admin")

  let users: ApiAdminUser[] = []
  let pizzas: ApiPizza[] = []
  let transactions: ApiTransaction[] = []
  let subscriptionRevenue = 0
  let loadError = false

  try {
    const [loadedUsers, loadedPizzas, loadedTransactions] = await Promise.all([
      getAdminUsers(),
      getAllPizzas(),
      getAdminTransactions(),
    ])
    users = loadedUsers
    pizzas = loadedPizzas
    transactions = loadedTransactions.data
    subscriptionRevenue = loadedTransactions.meta.revenue
  } catch {
    loadError = true
  }

  const customers = users.filter((entry) => entry.role === "customer").length
  const vendors = users.filter((entry) => entry.roles.includes("vendor")).length
  const pendingMenu = pizzas.filter(
    (pizza) => pizza.status === "pending"
  ).length

  const sections = [
    {
      href: "/admin/users",
      title: "Registered users",
      description:
        "Approve restaurant applications, search customers and vendors, suspend an account or close a restaurant.",
      meta: `${users.length} account${users.length === 1 ? "" : "s"}`,
    },
    {
      href: "/admin/menu",
      title: "Published menu",
      description:
        "Review every pizza across the platform, fix listings and take items off sale.",
      meta: `${pizzas.length} item${pizzas.length === 1 ? "" : "s"}`,
    },
    {
      href: "/admin/transactions",
      title: "Subscription transactions",
      description:
        "Read-only ledger of vendor Premium payments recorded from verified Stripe events.",
      meta: `${transactions.length} transaction${transactions.length === 1 ? "" : "s"}`,
    },
  ]

  return (
    <DashboardShell
      role="Admin"
      title={`Welcome, ${user.name.split(" ")[0]}`}
      description="Platform-wide control: people, published menus and money."
      actions={
        <ButtonLink href="/admin/users">Review applications</ButtonLink>
      }
    >
      {loadError ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          Could not load platform data. Is pizzonic-server running on port 8000?
        </p>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Customers" value={String(customers)} />
            <Stat label="Vendors" value={String(vendors)} />
            <Stat
              label="Pending menu items"
              value={String(pendingMenu)}
              highlight={pendingMenu > 0}
            />
            <Stat
              label="Subscription revenue"
              value={formatPrice(subscriptionRevenue)}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <StatusDonutChart
              title="Account distribution"
              description="Registered customers, restaurant vendors and admins."
              data={buildUserRoleBreakdown(users)}
              emptyMessage="No registered accounts yet."
            />
            <ActivityBarChart
              title="Menu moderation status"
              description="Approved live pizzas, pending submissions and rejected items."
              data={buildMenuStatusBreakdown(pizzas).map((item) => ({
                label: item.name,
                value: item.value,
                color: item.color,
              }))}
              emptyMessage="No menu items submitted yet."
            />
          </div>

          <RevenueAreaChart
            title="Vendor subscription revenue"
            description="Verified Stripe Premium payments collected over time."
            data={buildSubscriptionRevenueSeries(transactions)}
            color="var(--chart-3)"
            emptyMessage="No verified subscription payments recorded yet."
          />
        </div>
      )}

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {sections.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="group rounded-xl border bg-card p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {section.meta}
            </p>
            <h2 className="mt-1 flex items-center justify-between gap-2 font-medium">
              {section.title}
              <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {section.description}
            </p>
          </Link>
        ))}
      </div>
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
      <p className={highlight ? "mt-1 font-semibold text-destructive" : "mt-1 font-semibold"}>
        {value}
      </p>
    </div>
  )
}
