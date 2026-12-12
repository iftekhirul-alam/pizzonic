import { redirect } from "next/navigation"

/** Old admin link; orders now live at /orders for customers. */
export default function LegacyDashboardOrdersPage() {
  redirect("/orders")
}
