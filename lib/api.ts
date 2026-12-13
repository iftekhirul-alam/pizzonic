/**
 * Typed access to the pizzonic-server REST API.
 *
 * These helpers run in Server Components, so the browser never talks to the
 * API for catalogue data. Auth is the exception: Better Auth is called from the
 * browser with the session cookie.
 */

import { API_URL, SERVER_API_URL } from "@/lib/api-url"
import type { UserRole } from "@/lib/auth-types"

export type ApiCategory = {
  id: string
  name: string
  slug: string
  description: string
  imageUrl: string
  sortOrder: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type PizzaStatus = "pending" | "approved" | "rejected"

export type ApiPizza = {
  id: string
  name: string
  slug: string
  description: string
  imageUrl: string
  images: string[]
  location: string
  price: number
  categoryId: string
  category?: Pick<ApiCategory, "id" | "name" | "slug">
  ingredients: string[]
  isAvailable: boolean
  isVegetarian: boolean
  isSpicy: boolean
  /** Moderation state. Only `approved` items are visible to customers. */
  status: PizzaStatus
  rejectionReason: string
  reviewedBy: string | null
  reviewedAt: string | null
  /** `null` for the house menu (seeded / admin-created items). */
  vendorId: string | null
  /** Derived on read from the owner's subscription plan. */
  isPremium: boolean
  vendor: { restaurantName: string; plan: VendorPlan } | null
  createdAt: string
  updatedAt: string
}

export type VendorPlan = "free" | "premium"

/** Admin view of a Better Auth account, with roles already normalised. */
export type ApiAdminUser = {
  id: string
  name: string
  email: string
  image: string | null
  roles: UserRole[]
  role: UserRole
  banned: boolean
  createdAt: string
}

export const ORDER_STATUSES = [
  "pending",
  "accepted",
  "preparing",
  "out_for_delivery",
  "delivered",
  "rejected",
  "cancelled",
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const ACTIVE_ORDER_STATUSES: readonly OrderStatus[] = [
  "pending",
  "accepted",
  "preparing",
  "out_for_delivery",
]

export type ApiOrderItem = {
  pizzaId: string
  name: string
  price: number
  quantity: number
  imageUrl: string
}

/** An order snapshots item names and prices so old receipts stay accurate. */
export type ApiOrder = {
  id: string
  userId: string
  customerName: string
  customerEmail: string
  vendorId: string | null
  items: ApiOrderItem[]
  total: number
  status: OrderStatus
  paymentMethod?: "cash" | "stripe"
  paymentStatus?: "unpaid" | "paid" | "refunded"
  paidAt?: string | null
  deliveryDate: string
  address: string
  phone: string
  notes: string
  history: { status: OrderStatus; at: string; by: string | null }[]
  createdAt: string
  updatedAt: string
}

/** A vendor's restaurant profile, created when their application is approved. */
export type ApiVendorProfile = {
  id: string
  userId: string
  restaurantName: string
  description: string
  address: string
  phone: string
  plan: VendorPlan
  premiumSince: string | null
  stripeSubscriptionId?: string | null
  createdAt: string
  updatedAt: string
}

export type TransactionStatus = "pending" | "succeeded" | "failed" | "refunded"

/** Immutable vendor subscription transaction recorded from Stripe events. */
export type ApiTransaction = {
  id: string
  vendorId: string
  plan: VendorPlan
  amount: number
  currency: string
  stripeSessionId: string
  stripeSubscriptionId: string | null
  status: TransactionStatus
  createdAt: string
  updatedAt: string
  vendor?: {
    id: string
    name: string
    email: string
    restaurantName: string | null
  }
}

export type PaginationMeta = {
  page: number
  limit: number
  total: number
  pages: number
}

export type VendorApplicationStatus = "pending" | "approved" | "rejected"

/**
 * A customer's request to open a restaurant. `userId` is the applicant;
 * approval is what grants the `vendor` role.
 */
export type ApiVendorApplication = {
  id: string
  userId: string
  applicantName: string
  applicantEmail: string
  restaurantName: string
  description: string
  address: string
  phone: string
  status: VendorApplicationStatus
  reviewedBy: string | null
  reviewedAt: string | null
  createdAt: string
  updatedAt: string
}

export type ApiIssue = {
  path: string
  message: string
}

export type ApiErrorPayload = {
  error?: {
    message?: string
    issues?: ApiIssue[]
  }
} | null

/**
 * Turn an API error response into a clear summary plus a per-field map so
 * forms never show a bare "Validation failed" without explaining why.
 */
export function extractApiError(
  payload: ApiErrorPayload,
  fallback: string
): { message: string; fieldErrors: Record<string, string> } {
  const issues = payload?.error?.issues ?? []
  const fieldErrors: Record<string, string> = {}

  for (const issue of issues) {
    if (issue.path && !(issue.path in fieldErrors)) {
      fieldErrors[issue.path] = issue.message
    }
  }

  if (issues.length > 0) {
    return {
      message: issues.map((issue) => issue.message).join(". "),
      fieldErrors,
    }
  }

  return {
    message: payload?.error?.message ?? fallback,
    fieldErrors,
  }
}

export class ApiError extends Error {
  readonly status: number
  readonly issues: ApiIssue[]

  constructor(message: string, status: number, issues: ApiIssue[] = []) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.issues = issues
  }
}

type Envelope<T> = { data: T }
type ListEnvelope<T> = { data: T[]; meta: PaginationMeta }

async function request<T>(path: string): Promise<T> {
  const baseUrl = typeof window === "undefined" ? SERVER_API_URL : API_URL
  const response = await fetch(`${baseUrl}${path}`, {
    cache: "no-store",
    headers: { Accept: "application/json" },
  })

  const payload = (await response.json().catch(() => null)) as
    | { error?: { message?: string; issues?: ApiIssue[] } }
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

export async function getCategories(): Promise<ApiCategory[]> {
  const { data } = await request<Envelope<ApiCategory[]>>("/api/categories")
  return data
}

export type PizzaSort = "name" | "price_asc" | "price_desc"

export type PizzaQuery = {
  search?: string
  category?: string
  location?: string
  available?: boolean
  featured?: boolean
  status?: "all" | PizzaStatus
  sort?: PizzaSort
  page?: number
  limit?: number
}

export async function getPizzas(
  query: PizzaQuery = {}
): Promise<ListEnvelope<ApiPizza>> {
  const params = new URLSearchParams()

  if (query.search) params.set("search", query.search)
  if (query.category) params.set("category", query.category)
  if (query.location) params.set("location", query.location)
  if (query.available !== undefined) {
    params.set("available", String(query.available))
  }
  if (query.featured !== undefined) {
    params.set("featured", String(query.featured))
  }
  if (query.status) params.set("status", query.status)
  if (query.sort && query.sort !== "name") params.set("sort", query.sort)
  if (query.page) params.set("page", String(query.page))
  if (query.limit) params.set("limit", String(query.limit))

  const suffix = params.size > 0 ? `?${params.toString()}` : ""
  return request<ListEnvelope<ApiPizza>>(`/api/pizzas${suffix}`)
}

/** Distinct delivery areas that currently have something on the menu. */
export async function getPizzaLocations(): Promise<string[]> {
  const { data } = await request<Envelope<string[]>>("/api/pizzas/locations")
  return data
}

/** One pizza by id or slug. */
export async function getPizza(idOrSlug: string): Promise<ApiPizza> {
  const { data } = await request<Envelope<ApiPizza>>(
    `/api/pizzas/${encodeURIComponent(idOrSlug)}`
  )

  return data
}

export function formatPrice(price: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(price)
}
