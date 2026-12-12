import type { Metadata } from "next"

import { PlaceholderPage } from "@/components/placeholder-page"

export const metadata: Metadata = { title: "Dashboard" }

export default function DashboardPage() {
  return (
    <PlaceholderPage
      title="Dashboard"
      description="Role-aware landing page. Admins will manage the menu and orders from here; customers get a summary of their account."
    />
  )
}
