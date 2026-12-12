import type { Metadata } from "next"

import {
  ComingSoon,
  DashboardShell,
} from "@/components/dashboard/dashboard-shell"
import { ButtonLink } from "@/components/ui/button-link"
import { VendorApplicationForm } from "@/components/vendor/vendor-application-form"
import type { ApiVendorApplication } from "@/lib/api"
import { requireRole } from "@/lib/server-session"
import { getOwnVendorApplication } from "@/lib/server-api"

export const metadata: Metadata = { title: "Customer Dashboard" }

const upcoming = [
  {
    title: "Order history",
    description:
      "Every past order with its status, total and a one-click reorder.",
  },
  {
    title: "Delivery addresses",
    description: "Save the places you order to and pick one at checkout.",
  },
  {
    title: "Track an order",
    description:
      "Follow an order from the oven to your door and cancel it while it is still pending.",
  },
]

export default async function CustomerDashboardPage() {
  const user = await requireRole(["customer"], "/dashboard")

  let application: ApiVendorApplication | null = null
  try {
    application = await getOwnVendorApplication()
  } catch {
    // The form still renders; submitting will surface a clearer error.
  }

  return (
    <DashboardShell
      role="Customer"
      title={`Welcome back, ${user.name.split(" ")[0]}`}
      description="Your orders, delivery addresses and favourites in one place."
      actions={
        <>
          <ButtonLink href="/menu">Browse menu</ButtonLink>
          <ButtonLink href="/orders" variant="outline">
            My orders
          </ButtonLink>
        </>
      }
    >
      <section className="mb-6 rounded-xl border bg-card p-6 shadow-sm">
        <h2 className="font-medium">Become a vendor</h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Own a restaurant? Send its details for review. Vendor accounts are
          created only when an admin approves the application.
        </p>
        <div className="mt-5">
          <VendorApplicationForm application={application} />
        </div>
      </section>

      <ComingSoon items={upcoming} />
    </DashboardShell>
  )
}
