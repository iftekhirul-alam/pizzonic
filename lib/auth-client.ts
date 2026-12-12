"use client"

import { createAuthClient } from "better-auth/react"

import { API_URL } from "@/lib/api-url"

/**
 * Browser-side Better Auth client. It calls the server on port 8000 and sends
 * the session cookie with every request. Keep this in one module so the whole
 * app shares a single session store (that is what makes the navbar update the
 * moment you sign in or out).
 */
export const authClient = createAuthClient({
  baseURL: API_URL,
})
