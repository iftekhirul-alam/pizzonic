import type { Metadata } from "next"

import {
  ComingSoon,
  DashboardShell,
} from "@/components/dashboard/dashboard-shell"
import { ButtonLink } from "@/components/ui/button-link"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "Admin Dashboard" }

const upcoming = [
  {
    title: "Registered users",
    description:
      "Search customers and vendors, promote a user to vendor, or ban an account.",
  },
  {
    title: "Published menu",
    description:
      "Review every pizza and category across restaurants before it goes live.",
  },
  {
    title: "Platform transactions",
    description:
      "Orders, payouts and subscription payments across the whole platform.",
  },
]

export default async function AdminDashboardPage() {
  const user = await requireRole(["admin"], "/admin")

  return (
    <DashboardShell
      role="Admin"
      title={`Welcome, ${user.name.split(" ")[0]}`}
      description="Platform-wide control: people, published menus and money."
      actions={
        <>
          <ButtonLink href="/admin/users">Users</ButtonLink>
          <ButtonLink href="/admin/menu" variant="outline">
            Menu
          </ButtonLink>
          <ButtonLink href="/admin/transactions" variant="outline">
            Transactions
          </ButtonLink>
        </>
      }
    >
      <ComingSoon items={upcoming} />
    </DashboardShell>
  )
}
