"use client"

/**
 * Tiny external store for the mock session.
 *
 * `localStorage` is an external system, so it is read through
 * `useSyncExternalStore` rather than copied into React state inside an effect.
 * That keeps the server render (no session) and the hydration render identical,
 * then re-renders with the real session once mounted — no mismatch, no flicker
 * of the wrong controls.
 *
 * To move to real auth, replace the bodies of `signIn`/`signOut` with calls to
 * `pizzonic-server` and have them emit after the request resolves.
 */

export type UserRole = "customer" | "admin"

export type AuthUser = {
  id: string
  name: string
  email: string
  role: UserRole
  image?: string | null
}

const STORAGE_KEY = "pizzonic.auth.user"

const listeners = new Set<() => void>()

let cachedRaw: string | null | undefined
let cachedUser: AuthUser | null = null

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

/** Snapshot must return a stable reference when nothing changed. */
export function getSnapshot(): AuthUser | null {
  const raw = readRaw()

  if (raw !== cachedRaw) {
    cachedRaw = raw

    if (raw) {
      try {
        cachedUser = JSON.parse(raw) as AuthUser
      } catch {
        // A corrupt entry should not break the app; treat it as signed out.
        cachedUser = null
      }
    } else {
      cachedUser = null
    }
  }

  return cachedUser
}

/** Server-rendered HTML always assumes a signed-out visitor. */
export function getServerSnapshot(): AuthUser | null {
  return null
}

function emit() {
  for (const listener of listeners) {
    listener()
  }
}

/** Keep other tabs of the same site in sync. */
function handleStorage(event: StorageEvent) {
  if (event.key === STORAGE_KEY || event.key === null) {
    emit()
  }
}

export function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("storage", handleStorage)

  return () => {
    listeners.delete(listener)

    if (listeners.size === 0) {
      window.removeEventListener("storage", handleStorage)
    }
  }
}

export function signIn(user: AuthUser) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
  emit()
}

export function signOut() {
  window.localStorage.removeItem(STORAGE_KEY)
  emit()
}
