import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { VendorMenuManager } from "@/components/vendor/vendor-menu-manager"
import { ButtonLink } from "@/components/ui/button-link"
import { getCategories } from "@/lib/api"
import type { ApiCategory, ApiPizza, ApiVendorProfile } from "@/lib/api"
import { FREE_MENU_LIMIT } from "@/lib/plans"
import { getVendorPizzas, getVendorProfile } from "@/lib/server-api"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "Menu Manager" }

export default async function VendorMenuPage() {
  await requireRole(["vendor"], "/vendor/menu")

  let pizzas: ApiPizza[] = []
  let categories: ApiCategory[] = []
  let profile: ApiVendorProfile | null = null
  let loadError = false

  try {
    const [loadedPizzas, loadedCategories, loadedProfile] = await Promise.all([
      getVendorPizzas(),
      getCategories(),
      getVendorProfile(),
    ])
    pizzas = loadedPizzas
    categories = loadedCategories
    profile = loadedProfile
  } catch {
    loadError = true
  }

  return (
    <DashboardShell
      role="Vendor"
      title="Menu manager"
      description="Create items for review, keep availability current and track approval status."
      actions={
        <ButtonLink href="/menu" variant="outline">
          View public menu
        </ButtonLink>
      }
    >
      {loadError || !profile ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          Could not load your menu. Is pizzonic-server running on port 8000?
        </p>
      ) : (
        <VendorMenuManager
          pizzas={pizzas}
          categories={categories}
          plan={profile.plan}
          menuLimit={profile.plan === "premium" ? null : FREE_MENU_LIMIT}
        />
      )}
    </DashboardShell>
  )
}
