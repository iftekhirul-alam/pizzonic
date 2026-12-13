"use client"

import { clearClientJwt } from "@/lib/api-client"
import { authClient } from "@/lib/auth-client"
import { toAuthUser, type AuthUser } from "@/lib/auth-types"

export type { AuthUser, UserRole } from "@/lib/auth-types"

/**
 * Read the real Better Auth session from anywhere in the client tree.
 * `signOut` clears the cookie and the shared session store re-renders every
 * consumer, so the navbar switches back immediately.
 */
export function useAuth() {
  const { data, isPending, refetch } = authClient.useSession()

  const user: AuthUser | null = data?.user ? toAuthUser(data.user) : null

  async function signOut() {
    clearClientJwt()
    await authClient.signOut()
    // signOut clears the cookie, but the shared session store is not always
    // updated by the client, so pull the (now empty) session explicitly.
    await refetch()
  }

  return { user, isLoading: isPending, signOut }
}
