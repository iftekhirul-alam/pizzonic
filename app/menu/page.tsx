import type { Metadata } from "next"

import { PlaceholderPage } from "@/components/placeholder-page"

export const metadata: Metadata = { title: "Browse Menu" }

export default function MenuPage() {
  return (
    <PlaceholderPage
      title="Browse the menu"
      description="Every pizza, side and drink will be listed here, loaded from the Pizzonic API."
    />
  )
}
