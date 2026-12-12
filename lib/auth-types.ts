/**
 * Application roles.
 *
 * Better Auth stores roles as a comma-separated string (`"admin"`,
 * `"vendor"`, `"customer"`, or a combination). The UI only ever needs the
 * highest-privilege role, so that mapping happens once, here.
 */
export type UserRole = "customer" | "vendor" | "admin"

export type AuthUser = {
  id: string
  name: string
  email: string
  role: UserRole
  image?: string | null
}

type SessionUser = {
  id: string
  name: string
  email: string
  role?: string | null
  image?: string | null
}

const ROLE_ORDER: UserRole[] = ["customer", "vendor", "admin"]

/** Every known role on the account, lowest privilege first. */
export function parseRoles(value: string | null | undefined): UserRole[] {
  const stored = (value ?? "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)

  // Accounts created before the role rework were stored as `user`.
  if (stored.includes("user")) {
    stored.push("customer")
  }

  return ROLE_ORDER.filter((role) => stored.includes(role))
}

/** The role that decides which dashboard and nav links the user gets. */
export function primaryRole(value: string | null | undefined): UserRole {
  const roles = parseRoles(value)
  return roles.at(-1) ?? "customer"
}

export function toAuthUser(user: SessionUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: primaryRole(user.role),
    image: user.image ?? null,
  }
}
