/**
 * Base URL of pizzonic-server.
 *
 * `NEXT_PUBLIC_*` values are inlined at build time, so this one module works in
 * both Server and Client Components.
 */
export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000"
).replace(/\/+$/, "")
