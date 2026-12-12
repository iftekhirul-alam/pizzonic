import type { Metadata } from "next"

import { PlaceholderPage } from "@/components/placeholder-page"

export const metadata: Metadata = { title: "Menu Manager" }

export default function DashboardMenuPage() {
  return (
    <PlaceholderPage
      title="Menu manager"
      description="Admin-only CRUD for pizzas and categories: create, edit, hide or delete items on the menu."
    />
  )
}
