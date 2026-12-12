import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { VendorMenuManager } from "@/components/vendor/vendor-menu-manager"
import { ButtonLink } from "@/components/ui/button-link"
import {
  getCategories,
  getPizzas,
  type ApiCategory,
  type ApiPizza,
} from "@/lib/api"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "Menu Manager" }

/**
 * Admin menu review: the same editor vendors use, opened up to every pizza.
 * Availability is the quickest moderation lever; editing or deleting covers
 * the rest.
 */
export default async function AdminMenuPage() {
  await requireRole(["admin"], "/admin/menu")

  let pizzas: ApiPizza[] = []
  let categories: ApiCategory[] = []
  let loadError = false

  try {
    const [loadedPizzas, loadedCategories] = await Promise.all([
      getPizzas({ limit: 100 }),
      getCategories(),
    ])
    pizzas = loadedPizzas.data
    categories = loadedCategories
  } catch {
    loadError = true
  }

  const unavailable = pizzas.filter((pizza) => !pizza.isAvailable).length
  const vendorItems = pizzas.filter((pizza) => pizza.vendorId).length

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
      {loadError ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          Could not load the menu. Is pizzonic-server running on port 8000?
        </p>
      ) : (
        <>
          <div className="mb-5 grid gap-4 sm:grid-cols-3">
            <Stat label="Menu items" value={String(pizzas.length)} />
            <Stat label="From vendors" value={String(vendorItems)} />
            <Stat
              label="Unavailable"
              value={String(unavailable)}
              highlight={unavailable > 0}
            />
          </div>

          <p className="mb-4 text-sm text-muted-foreground">
            Toggle <span className="font-medium text-foreground">Available</span>{" "}
            off to hide an item without deleting it. Vendor-owned items stay
            theirs; this editor is an override for moderation.
          </p>

          <VendorMenuManager
            pizzas={pizzas}
            categories={categories}
            plan="premium"
            menuLimit={null}
            variant="admin"
          />
        </>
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
      <p className={highlight ? "mt-1 font-semibold text-destructive" : "mt-1 font-semibold"}>
        {value}
      </p>
    </div>
  )
}
