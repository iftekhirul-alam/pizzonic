import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { ProfileSettings } from "@/components/profile/profile-settings"
import { ButtonLink } from "@/components/ui/button-link"
import { dashboardPathFor, roleLabels } from "@/lib/roles"
import { requireUser } from "@/lib/server-session"

export const metadata: Metadata = { title: "Profile Settings" }

export default async function ProfilePage() {
  const user = await requireUser("/profile")

  return (
    <DashboardShell
      role={roleLabels[user.role]}
      title="Profile settings"
      description={`Signed in as ${user.email}.`}
      actions={
        <ButtonLink href={dashboardPathFor(user.role)} variant="outline">
          Back to dashboard
        </ButtonLink>
      }
    >
      <ProfileSettings user={user} />
    </DashboardShell>
  )
}
