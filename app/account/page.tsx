import { redirect } from "next/navigation"

import { dashboardPathFor } from "@/lib/roles"
import { requireUser } from "@/lib/server-session"

/** Redirects signed-in users to their role-specific dashboard. */
export default async function AccountPage() {
  const user = await requireUser("/account")
  redirect(dashboardPathFor(user.role))
}
