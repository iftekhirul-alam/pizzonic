import type { Metadata } from "next"

import { PlaceholderPage } from "@/components/placeholder-page"

export const metadata: Metadata = { title: "Profile Settings" }

export default function ProfilePage() {
  return (
    <PlaceholderPage
      title="Profile settings"
      description="Update your name, email, avatar and password once authentication is handled by the server."
    />
  )
}
