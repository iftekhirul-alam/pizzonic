import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import { toAuthUser, type AuthUser, type UserRole } from "@/lib/auth-types"
import { dashboardPathFor } from "@/lib/roles"

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"

/**
 * Read the signed-in user on the server (Server Components, layouts).
 *
 * The session cookie belongs to the API origin but lives on `localhost`, so it
 * is sent to this app too. We forward it to Better Auth's `get-session`
 * endpoint instead of reimplementing session parsing.
 */
export async function getServerSession(): Promise<AuthUser | null> {
  const cookieStore = await cookies()
  const cookie = cookieStore
    .getAll()
    .map((entry) => `${entry.name}=${entry.value}`)
    .join("; ")

  if (!cookie) {
    return null
  }

  try {
    const response = await fetch(`${API_URL}/api/auth/get-session`, {
      headers: { cookie },
      cache: "no-store",
    })

    if (!response.ok) {
      return null
    }

    const data = (await response.json()) as {
      user?: {
        id: string
        name: string
        email: string
        role?: string | null
        image?: string | null
      }
    } | null

    return data?.user ? toAuthUser(data.user) : null
  } catch {
    // API offline: behave like a signed-out visitor instead of crashing.
    return null
  }
}

/** Any signed-in user, otherwise the sign-in page (with a way back). */
export async function requireUser(currentPath: string): Promise<AuthUser> {
  const user = await getServerSession()

  if (!user) {
    redirect(`/sign-in?next=${encodeURIComponent(currentPath)}`)
  }

  return user
}

/**
 * A signed-in user holding one of `allowed` roles. Anyone else is sent to the
 * dashboard for their own role rather than a dead end.
 */
export async function requireRole(
  allowed: UserRole[],
  currentPath: string
): Promise<AuthUser> {
  const user = await requireUser(currentPath)

  if (!allowed.includes(user.role)) {
    redirect(dashboardPathFor(user.role))
  }

  return user
}
