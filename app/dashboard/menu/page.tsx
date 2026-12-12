import { redirect } from "next/navigation"

/** Old menu link; admins manage the menu at /admin/menu. */
export default function LegacyDashboardMenuPage() {
  redirect("/admin/menu")
}
