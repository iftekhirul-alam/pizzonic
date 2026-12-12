import type { Metadata } from "next"

import {
  ComingSoon,
  DashboardShell,
} from "@/components/dashboard/dashboard-shell"
import { ButtonLink } from "@/components/ui/button-link"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "Menu Manager" }

export default async function AdminMenuPage() {
  await requireRole(["admin"], "/admin/menu")

  return (
    <DashboardShell
      role="Admin"
      title="Published menu"
      description="Review and correct what is live on the public menu."
      actions={
        <ButtonLink href="/menu" variant="outline">
          View public menu
        </ButtonLink>
      }
    >
      <ComingSoon
        items={[
          {
            title: "Review items",
            description:
              "See every pizza with its vendor, price and availability before customers do.",
          },
          {
            title: "Edit or unpublish",
            description:
              "Fix a listing or take it down. The API already supports full pizza and category CRUD.",
          },
        ]}
      />
    </DashboardShell>
  )
}
