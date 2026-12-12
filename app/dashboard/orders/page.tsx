import type { Metadata } from "next"

import { PlaceholderPage } from "@/components/placeholder-page"

export const metadata: Metadata = { title: "Manage Orders" }

export default function DashboardOrdersPage() {
  return (
    <PlaceholderPage
      title="Manage orders"
      description="Admin-only view of every incoming order, with status changes such as preparing, out for delivery and completed."
    />
  )
}
