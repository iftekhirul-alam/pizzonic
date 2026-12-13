import { cookies } from "next/headers"

import {
  ApiError,
  type ApiAdminUser,
  type ApiOrder,
  type ApiPizza,
  type ApiTransaction,
  type ApiVendorApplication,
  type ApiVendorProfile,
  type OrderStatus,
  type TransactionStatus,
  type VendorApplicationStatus,
} from "@/lib/api"
import { SERVER_API_URL } from "@/lib/api-url"

async function exchangeJwt(cookie: string): Promise<string | null> {
  if (!cookie) return null
  try {
    const response = await fetch(`${SERVER_API_URL}/api/auth/token`, {
      cache: "no-store",
      headers: { Accept: "application/json", cookie },
    })
    if (!response.ok) return null
    const payload = (await response.json().catch(() => null)) as {
      token?: string
    } | null
    return typeof payload?.token === "string" ? payload.token : null
  } catch {
    return null
  }
}

/**
 * Server-side API access that exchanges the visitor's session cookie for a
 * signed JWT and forwards `Authorization: Bearer <jwt>` to `pizzonic-server`.
 */
export async function serverApiGet<T>(path: string): Promise<T> {
  const cookieStore = await cookies()
  const cookie = cookieStore
    .getAll()
    .map((entry) => `${entry.name}=${entry.value}`)
    .join("; ")

  const jwt = await exchangeJwt(cookie)

  const response = await fetch(`${SERVER_API_URL}${path}`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(cookie ? { cookie } : {}),
      ...(jwt ? { Authorization: `Bearer ${jwt}` } : {}),
    },
  })

  const payload = (await response.json().catch(() => null)) as
    | { error?: { message?: string; issues?: { path: string; message: string }[] } }
    | null

  if (!response.ok) {
    throw new ApiError(
      payload?.error?.message ?? `Request failed with status ${response.status}`,
      response.status,
      payload?.error?.issues ?? []
    )
  }

  return payload as T
}

export async function getVendorApplications(
  status?: VendorApplicationStatus
): Promise<ApiVendorApplication[]> {
  const suffix = status ? `?status=${status}` : ""
  const { data } = await serverApiGet<{ data: ApiVendorApplication[] }>(
    `/api/vendor-applications${suffix}`
  )

  return data
}

/** The signed-in customer's latest application, if any. */
export async function getOwnVendorApplication(): Promise<ApiVendorApplication | null> {
  const [application] = await getVendorApplications()
  return application ?? null
}

/** The signed-in vendor's restaurant profile (server creates it on demand). */
export async function getVendorProfile(): Promise<ApiVendorProfile> {
  const { data } = await serverApiGet<{ data: ApiVendorProfile }>(
    "/api/vendor/profile"
  )

  return data
}

/** Only the pizzas owned by the signed-in vendor. */
export async function getVendorPizzas(): Promise<ApiPizza[]> {
  const { data } = await serverApiGet<{ data: ApiPizza[] }>(
    "/api/pizzas?mine=true&limit=100"
  )

  return data
}

/** Admin moderation view: every item, including pending and rejected ones. */
export async function getAllPizzas(): Promise<ApiPizza[]> {
  const { data } = await serverApiGet<{ data: ApiPizza[] }>(
    "/api/pizzas?status=all&limit=100"
  )

  return data
}

/** Orders visible to the signed-in user (customer, vendor, or admin). */
export async function getOrders(status?: OrderStatus): Promise<ApiOrder[]> {
  const suffix = status ? `?status=${status}` : ""
  const { data } = await serverApiGet<{ data: ApiOrder[] }>(
    `/api/orders${suffix}`
  )

  return data
}

/** A single order; the API checks ownership before returning it. */
export async function getOrder(id: string): Promise<ApiOrder> {
  const { data } = await serverApiGet<{ data: ApiOrder }>(`/api/orders/${id}`)

  return data
}

/** Admin user directory, optionally narrowed by search and role. */
export async function getAdminUsers({
  search,
  role,
}: {
  search?: string
  role?: string
} = {}): Promise<ApiAdminUser[]> {
  const params = new URLSearchParams()
  if (search) params.set("search", search)
  if (role) params.set("role", role)

  const suffix = params.size > 0 ? `?${params.toString()}` : ""
  const { data } = await serverApiGet<{ data: ApiAdminUser[] }>(
    `/api/admin/users${suffix}`
  )

  return data
}

/** Read-only Stripe subscription transaction ledger for admins. */
export async function getAdminTransactions(
  status?: TransactionStatus
): Promise<{
  data: ApiTransaction[]
  meta: { total: number; succeededCount: number; revenue: number }
}> {
  const suffix = status ? `?status=${status}` : ""
  return serverApiGet<{
    data: ApiTransaction[]
    meta: { total: number; succeededCount: number; revenue: number }
  }>(`/api/admin/transactions${suffix}`)
}
