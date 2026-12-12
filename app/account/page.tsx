import type { Metadata } from "next"

import { PlaceholderPage } from "@/components/placeholder-page"

export const metadata: Metadata = { title: "My Account" }

export default function AccountPage() {
  return (
    <PlaceholderPage
      title="My account"
      description="Your profile summary, saved addresses and order history will live here."
    />
  )
}
