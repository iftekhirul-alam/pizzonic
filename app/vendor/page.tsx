import type { Metadata } from "next"

import {
  ComingSoon,
  DashboardShell,
} from "@/components/dashboard/dashboard-shell"
import { ButtonLink } from "@/components/ui/button-link"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "Vendor Dashboard" }

const upcoming = [
  {
    title: "Restaurant profile",
    description:
      "Name, description, address and opening hours shown to customers.",
  },
  {
    title: "Menu management",
    description:
      "Add, edit and remove your pizzas, set prices and mark items sold out.",
  },
  {
    title: "Incoming orders",
    description:
      "See new orders as they arrive and accept or reject them with a reason.",
  },
  {
    title: "Subscription plan",
    description:
      "Review your plan, see what it includes and change it when needed.",
  },
]

export default async function VendorDashboardPage() {
  const user = await requireRole(["vendor"], "/vendor")

  return (
    <DashboardShell
      role="Vendor"
      title={`Welcome, ${user.name.split(" ")[0]}`}
      description="Run your restaurant: keep the menu current and handle the orders that come in."
      actions={
        <>
          <ButtonLink href="/vendor/menu">Manage menu</ButtonLink>
          <ButtonLink href="/menu" variant="outline">
            View public menu
          </ButtonLink>
        </>
      }
    >
      <ComingSoon items={upcoming} />
    </DashboardShell>
  )
}
