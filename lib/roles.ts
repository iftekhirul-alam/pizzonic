import type { UserRole } from "@/lib/auth-types"

/** Where each role lands after sign-in and from the profile dropdown. */
export function dashboardPathFor(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin"
    case "vendor":
      return "/vendor"
    default:
      return "/dashboard"
  }
}

export const roleLabels: Record<UserRole, string> = {
  customer: "Customer",
  vendor: "Vendor",
  admin: "Admin",
}
