import type { Metadata } from "next"

import {
  ComingSoon,
  DashboardShell,
} from "@/components/dashboard/dashboard-shell"
import { ButtonLink } from "@/components/ui/button-link"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "Menu Manager" }

export default async function VendorMenuPage() {
  await requireRole(["vendor"], "/vendor/menu")

  return (
    <DashboardShell
      role="Vendor"
      title="Menu manager"
      description="Create pizzas, update prices and take items off the menu."
      actions={
        <ButtonLink href="/menu" variant="outline">
          View public menu
        </ButtonLink>
      }
    >
      <ComingSoon
        items={[
          {
            title: "Create a pizza",
            description:
              "Name, description, price, category, image URL and dietary flags.",
          },
          {
            title: "Edit and retire items",
            description:
              "Update a pizza, or mark it unavailable instead of deleting its history.",
          },
          {
            title: "Categories",
            description:
              "Group the menu into categories customers can filter by.",
          },
        ]}
      />
    </DashboardShell>
  )
}
