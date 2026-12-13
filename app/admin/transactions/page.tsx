import type { Metadata } from "next"
import Link from "next/link"
import { Lock } from "lucide-react"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { ButtonLink } from "@/components/ui/button-link"
import {
  formatPrice,
  type ApiTransaction,
  type TransactionStatus,
} from "@/lib/api"
import { formatDate } from "@/lib/format"
import { getAdminTransactions } from "@/lib/server-api"
import { requireRole } from "@/lib/server-session"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Transactions" }

type SearchParams = { status?: string | string[] }

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? ""
}

const statusLabels: Record<TransactionStatus, string> = {
  succeeded: "Succeeded",
  pending: "Pending",
  failed: "Failed",
  refunded: "Refunded",
}

const statusStyles: Record<TransactionStatus, string> = {
  succeeded: "border-success/30 bg-success/10 text-success",
  pending: "border-highlight/40 bg-highlight/10 text-foreground",
  failed: "border-destructive/30 bg-destructive/10 text-destructive",
  refunded: "border-border bg-muted text-muted-foreground",
}

export default async function AdminTransactionsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requireRole(["admin"], "/admin/transactions")

  const query = await searchParams
  const statusParam = first(query.status)
  const activeStatus = (
    ["succeeded", "pending", "failed", "refunded"] as const
  ).includes(statusParam as TransactionStatus)
    ? (statusParam as TransactionStatus)
    : undefined

  let transactions: ApiTransaction[] = []
  let revenue = 0
  let succeededCount = 0
  let loadError = false

  try {
    const result = await getAdminTransactions(activeStatus)
    transactions = result.data
    revenue = result.meta.revenue
    succeededCount = result.meta.succeededCount
  } catch {
    loadError = true
  }

  const failedOrPending = transactions.filter(
    (entry) => entry.status === "failed" || entry.status === "pending"
  ).length

  const filters: { label: string; value?: TransactionStatus }[] = [
    { label: "All" },
    { label: "Succeeded", value: "succeeded" },
    { label: "Pending", value: "pending" },
    { label: "Failed", value: "failed" },
    { label: "Refunded", value: "refunded" },
  ]

  return (
    <DashboardShell
      role="Admin"
      title="Subscription transactions"
      description="Read-only ledger of every vendor Premium payment processed through Stripe."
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
            <Stat label="Transactions" value={String(transactions.length)} />
            <Stat label="Succeeded" value={String(succeededCount)} />
            <Stat label="Subscription revenue" value={formatPrice(revenue)} />
            <Stat
              label="Pending / Failed"
              value={String(failedOrPending)}
              highlight={failedOrPending > 0}
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {filters.map((filter) => {
              const selected =
                filter.value === undefined
                  ? !activeStatus
                  : activeStatus === filter.value
              return (
                <Link
                  key={filter.label}
                  href={
                    filter.value
                      ? `/admin/transactions?status=${filter.value}`
                      : "/admin/transactions"
                  }
                  className={cn(
                    "rounded-full border px-3 py-1 text-sm transition-colors",
                    selected
                      ? "border-brand/40 bg-brand/10 font-medium text-brand"
                      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  )}
                >
                  {filter.label}
                </Link>
              )
            })}
          </div>

          {transactions.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed p-10 text-center">
              <p className="font-medium">No subscription transactions yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Verified Stripe subscription payments will appear here
                automatically when vendors upgrade to Premium.
              </p>
              <div className="mt-5 flex justify-center">
                <ButtonLink href="/admin/users" variant="outline">
                  Manage vendors
                </ButtonLink>
              </div>
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto rounded-xl border bg-card shadow-sm">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="border-b bg-muted/50 text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium">Vendor</th>
                    <th className="px-4 py-3 font-medium">Plan</th>
                    <th className="px-4 py-3 text-right font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Stripe session</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {transactions.map((entry) => (
                    <tr key={entry.id} className="align-top">
                      <td className="px-4 py-3">
                        <p className="font-medium">
                          {entry.vendor?.restaurantName ||
                            entry.vendor?.name ||
                            "Vendor"}
                        </p>
                        {entry.vendor?.email ? (
                          <p className="text-xs text-muted-foreground">
                            {entry.vendor.email}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 capitalize">{entry.plan}</td>
                      <td className="px-4 py-3 text-right font-medium">
                        {formatPrice(entry.amount, entry.currency)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
                            statusStyles[entry.status]
                          )}
                        >
                          {statusLabels[entry.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                        {entry.stripeSessionId.slice(0, 18)}…
                      </td>
                      <td className="px-4 py-3">
                        {formatDate(entry.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="size-3.5 shrink-0" aria-hidden="true" />
            Payment records are immutable and written exclusively from verified
            Stripe Checkout events.
          </p>
        </>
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
          highlight ? "mt-1 font-semibold text-destructive" : "mt-1 font-semibold"
        }
      >
        {value}
      </p>
    </div>
  )
}
