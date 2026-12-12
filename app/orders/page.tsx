import type { Metadata } from "next"

import { PlaceholderPage } from "@/components/placeholder-page"

export const metadata: Metadata = { title: "My Orders" }

export default function OrdersPage() {
  return (
    <PlaceholderPage
      title="My orders"
      description="A history of your orders with their current status and a link to reorder."
    />
  )
}
