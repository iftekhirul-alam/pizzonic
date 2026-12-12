import type { Metadata } from "next"

import {
  ComingSoon,
  DashboardShell,
} from "@/components/dashboard/dashboard-shell"
import { ButtonLink } from "@/components/ui/button-link"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "My Orders" }

export default async function OrdersPage() {
  await requireRole(["customer"], "/orders")

  return (
    <DashboardShell
      role="Customer"
      title="My orders"
      description="Track active deliveries and look back at everything you have ordered."
      actions={
        <ButtonLink href="/menu" variant="outline">
          Browse menu
        </ButtonLink>
      }
    >
      <ComingSoon
        items={[
          {
            title: "Active orders",
            description:
              "Live status for orders in progress, with the option to cancel while they are still pending.",
          },
          {
            title: "Past orders",
            description:
              "A full history with totals, delivery addresses and an order-again shortcut.",
          },
        ]}
      />
    </DashboardShell>
  )
}
