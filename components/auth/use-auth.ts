"use client"

import * as React from "react"

import {
  getServerSnapshot,
  getSnapshot,
  signIn,
  signOut,
  subscribe,
} from "@/lib/auth-store"

export type { AuthUser, UserRole } from "@/lib/auth-store"

/**
 * Read the current session from anywhere in the client tree. Every consumer
 * re-renders the moment `signIn` or `signOut` is called.
 */
export function useAuth() {
  const user = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  )

  return { user, signIn, signOut }
}
