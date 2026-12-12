import type { Metadata } from "next"

import {
  ComingSoon,
  DashboardShell,
} from "@/components/dashboard/dashboard-shell"
import { requireUser } from "@/lib/server-session"

export const metadata: Metadata = { title: "Profile Settings" }

export default async function ProfilePage() {
  const user = await requireUser("/profile")

  return (
    <DashboardShell
      role={user.role}
      title="Profile settings"
      description={`Signed in as ${user.email}.`}
    >
      <ComingSoon
        items={[
          {
            title: "Personal details",
            description:
              "Change your name and avatar. Email changes go through a verification step.",
          },
          {
            title: "Password",
            description:
              "Set a new password, or add one if you signed up with Google.",
          },
          {
            title: "Security",
            description:
              "Review the devices and sessions signed in to your account.",
          },
        ]}
      />
    </DashboardShell>
  )
}
