"use client"

import { API_URL } from "@/lib/api-url"

let cachedToken: string | null = null
let cachedExpiresAt = 0
let inflightToken: Promise<string | null> | null = null

function parseJwtExpiryMs(token: string): number {
  try {
    const parts = token.split(".")
    if (parts.length !== 3) return 0
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/")
    const json = JSON.parse(atob(base64)) as { exp?: number }
    return typeof json.exp === "number" ? json.exp * 1000 : 0
  } catch {
    return 0
  }
}

/** Clear the in-memory JWT cache on sign-out or 401. */
export function clearClientJwt() {
  cachedToken = null
  cachedExpiresAt = 0
}

/**
 * Fetch a short-lived signed JWT from `/api/auth/token` and keep it strictly
 * in memory (never `localStorage`) until 30s before expiry.
 */
export async function getClientJwt(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh && cachedToken && Date.now() < cachedExpiresAt - 30_000) {
    return cachedToken
  }

  if (inflightToken) {
    return inflightToken
  }

  inflightToken = fetch(`${API_URL}/api/auth/token`, {
    method: "GET",
    credentials: "include",
    headers: { Accept: "application/json" },
  })
    .then(async (response) => {
      if (!response.ok) {
        clearClientJwt()
        return null
      }
      const payload = (await response.json().catch(() => null)) as {
        token?: string
      } | null
      const token = typeof payload?.token === "string" ? payload.token : null
      if (!token) {
        clearClientJwt()
        return null
      }
      cachedToken = token
      cachedExpiresAt = parseJwtExpiryMs(token) || Date.now() + 10 * 60_000
      return token
    })
    .catch(() => null)
    .finally(() => {
      inflightToken = null
    })

  return inflightToken
}

/**
 * Authenticated `fetch` wrapper for `pizzonic-server` endpoints.
 * Attaches `Authorization: Bearer <jwt>` along with session credentials, and
 * refreshes the JWT once if the server returns 401.
 */
export async function apiFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const send = async (token: string | null) => {
    const headers = new Headers(init.headers)
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`)
    }
    return fetch(`${API_URL}${path}`, {
      ...init,
      credentials: "include",
      headers,
    })
  }

  const token = await getClientJwt()
  const response = await send(token)

  if (response.status === 401 && token) {
    clearClientJwt()
    const freshToken = await getClientJwt(true)
    if (freshToken) {
      return send(freshToken)
    }
  }

  return response
}
