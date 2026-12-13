"use client"

import { jwtClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"

/**
 * Browser-side Better Auth client. It calls the server on port 8000 and sends
 * the session cookie with every request, plus supports JWKS/JWT retrieval via
 * `jwtClient()`.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
  plugins: [jwtClient()],
})
