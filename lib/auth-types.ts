/**
 * The UI speaks in two roles: `customer` and `admin`.
 * Better Auth stores the core role as `user` and `admin`, so the boundary is
 * mapped here once instead of in every component.
 */
export type UserRole = "customer" | "admin"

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

export function toAuthUser(user: SessionUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role === "admin" ? "admin" : "customer",
    image: user.image ?? null,
  }
}
