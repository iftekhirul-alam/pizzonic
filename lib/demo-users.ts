import type { AuthUser } from "@/lib/auth-store"

/**
 * Stand-ins used by the placeholder auth pages until the server issues real
 * sessions. Delete this file once `/sign-in` talks to `pizzonic-server`.
 */
export const demoCustomer: AuthUser = {
  id: "usr_demo_customer",
  name: "Ada Lovelace",
  email: "ada@example.com",
  role: "customer",
  image: null,
}

export const demoAdmin: AuthUser = {
  id: "usr_demo_admin",
  name: "Marco Rossi",
  email: "marco@pizzonic.com",
  role: "admin",
  image: null,
}
