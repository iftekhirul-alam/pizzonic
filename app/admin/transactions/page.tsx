import type { Metadata } from "next"

import {
  ComingSoon,
  DashboardShell,
} from "@/components/dashboard/dashboard-shell"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "Transactions" }

export default async function AdminTransactionsPage() {
  await requireRole(["admin"], "/admin/transactions")

  return (
    <DashboardShell
      role="Admin"
      title="Platform transactions"
      description="Orders and payments across every vendor on Pizzonic."
    >
      <ComingSoon
        items={[
          {
            title: "Transaction ledger",
            description:
              "Each order with its vendor, customer, amount and payment state.",
          },
          {
            title: "Subscription revenue",
            description:
              "Vendor plan payments and what they contribute to the platform.",
          },
        ]}
      />
    </DashboardShell>
  )
}
