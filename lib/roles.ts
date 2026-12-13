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

/**
 * Only allow same-site absolute paths (`//evil.com` is protocol-relative).
 */
export function safeNextPath(next?: string | null): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return null
  }
  return next
}

export const roleLabels: Record<UserRole, string> = {
  customer: "Customer",
  vendor: "Vendor",
  admin: "Admin",
}
