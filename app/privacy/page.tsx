import type { Metadata } from "next"

import { PlaceholderPage } from "@/components/placeholder-page"

export const metadata: Metadata = { title: "Privacy Policy" }

export default function PrivacyPage() {
  return (
    <PlaceholderPage
      title="Privacy policy"
      description="How Pizzonic collects, stores and uses customer data."
    />
  )
}
