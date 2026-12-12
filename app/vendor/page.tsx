import type { Metadata } from "next"

import {
  ComingSoon,
  DashboardShell,
} from "@/components/dashboard/dashboard-shell"
import { SubscriptionPanel } from "@/components/vendor/subscription-panel"
import { VendorProfileForm } from "@/components/vendor/vendor-profile-form"
import { ButtonLink } from "@/components/ui/button-link"
import type { ApiPizza, ApiVendorProfile } from "@/lib/api"
import { getVendorPizzas, getVendorProfile } from "@/lib/server-api"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "Vendor Dashboard" }

const upcoming = [
  {
    title: "Incoming orders",
    description:
      "See new orders as they arrive and accept or reject them with a reason.",
  },
  {
    title: "Opening hours",
    description:
      "Tell customers when you are taking orders, so the checkout can respect it.",
  },
]

export default async function VendorDashboardPage() {
  const user = await requireRole(["vendor"], "/vendor")

  let profile: ApiVendorProfile | null = null
  let pizzas: ApiPizza[] = []
  let loadError = false

  try {
    const [loadedProfile, loadedPizzas] = await Promise.all([
      getVendorProfile(),
      getVendorPizzas(),
    ])
    profile = loadedProfile
    pizzas = loadedPizzas
  } catch {
    loadError = true
  }

  return (
    <DashboardShell
      role="Vendor"
      title={`Welcome, ${user.name.split(" ")[0]}`}
      description="Run your restaurant: keep the menu current and choose the plan that fits."
      actions={
        <>
          <ButtonLink href="/vendor/menu">Manage menu</ButtonLink>
          <ButtonLink href="/menu" variant="outline">
            View public menu
          </ButtonLink>
        </>
      }
    >
      {loadError || !profile ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          Could not load your restaurant profile. Is pizzonic-server running on
          port 8000?
        </p>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Restaurant" value={profile.restaurantName} />
            <Stat
              label="Menu items"
              value={`${pizzas.length}${profile.plan === "premium" ? "" : " / 5"}`}
            />
            <Stat
              label="Plan"
              value={profile.plan === "premium" ? "Premium" : "Free"}
              highlight={profile.plan === "premium"}
            />
          </div>

          <div id="subscription" className="scroll-mt-24">
            <SubscriptionPanel profile={profile} menuCount={pizzas.length} />
          </div>

          <section className="rounded-xl border bg-card p-6 shadow-sm">
            <h2 className="font-medium">Restaurant profile</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              These details are shown next to your pizzas.
            </p>
            <div className="mt-5">
              <VendorProfileForm profile={profile} />
            </div>
          </section>

          <ComingSoon items={upcoming} />
        </div>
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
          highlight
            ? "mt-1 truncate font-semibold text-highlight"
            : "mt-1 truncate font-semibold"
        }
      >
        {value}
      </p>
    </div>
  )
}
