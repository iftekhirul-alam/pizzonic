/**
 * Browser-facing base URL for API & Better Auth calls.
 *
 * When deployed on Vercel with `API_PROXY_TARGET`, this points to the frontend
 * origin (`https://pizzonic.vercel.app`) so `/api/*` rewrites keep session
 * cookies first-party and accessible to Server Components.
 */
export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
)
  .trim()
  .replace(/\/+$/, "")

/**
 * Server-only API target. Uses `API_PROXY_TARGET` directly when present so
 * Server Components talk straight to `pizzonic-server` without looping back
 * through this frontend deployment.
 */
export const SERVER_API_URL = (
  process.env.API_PROXY_TARGET?.trim() || API_URL
).replace(/\/+$/, "")
