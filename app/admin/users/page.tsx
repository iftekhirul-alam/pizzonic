import type { Metadata } from "next"

import {
  ComingSoon,
  DashboardShell,
} from "@/components/dashboard/dashboard-shell"
import { VendorApplicationReview } from "@/components/vendor/vendor-application-review"
import type { ApiVendorApplication } from "@/lib/api"
import { getVendorApplications } from "@/lib/server-api"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "Users" }

const userTools = [
  {
    title: "User list",
    description:
      "Search by name or email, filter by role, and see when an account joined.",
  },
  {
    title: "Account controls",
    description:
      "Ban an abusive account, or move a vendor back to customer if their restaurant closes.",
  },
]

export default async function AdminUsersPage() {
  await requireRole(["admin"], "/admin/users")

  let pending: ApiVendorApplication[] = []
  let loadError = false

  try {
    pending = await getVendorApplications("pending")
  } catch {
    loadError = true
  }

  return (
    <DashboardShell
      role="Admin"
      title="Registered users"
      description="Approve restaurant applications and manage every customer and vendor account."
    >
      <section>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-medium">Vendor applications</h2>
            <p className="text-sm text-muted-foreground">
              Approving an application turns that customer into a vendor.
            </p>
          </div>
          <span className="rounded-full border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            {pending.length} pending
          </span>
        </div>

        <div className="mt-4">
          {loadError ? (
            <p
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              Could not load applications. Is pizzonic-server running on port
              8000?
            </p>
          ) : (
            <VendorApplicationReview applications={pending} />
          )}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-medium">All users</h2>
        <div className="mt-4">
          <ComingSoon items={userTools} />
        </div>
      </section>
    </DashboardShell>
  )
}
