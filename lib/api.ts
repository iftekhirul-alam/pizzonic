/**
 * Typed access to the pizzonic-server REST API.
 *
 * These helpers run in Server Components, so the browser never talks to the
 * API for catalogue data. Auth is the exception: Better Auth is called from the
 * browser with the session cookie.
 */

import { API_URL } from "@/lib/api-url"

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

export type ApiPizza = {
  id: string
  name: string
  slug: string
  description: string
  imageUrl: string
  price: number
  categoryId: string
  category?: Pick<ApiCategory, "id" | "name" | "slug">
  ingredients: string[]
  isAvailable: boolean
  isVegetarian: boolean
  isSpicy: boolean
  /** `null` for the house menu (seeded / admin-created items). */
  vendorId: string | null
  /** Derived on read from the owner's subscription plan. */
  isPremium: boolean
  vendor: { restaurantName: string; plan: VendorPlan } | null
  createdAt: string
  updatedAt: string
}

export type VendorPlan = "free" | "premium"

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
  createdAt: string
  updatedAt: string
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
  const response = await fetch(`${API_URL}${path}`, {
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

export type PizzaQuery = {
  search?: string
  category?: string
  available?: boolean
  featured?: boolean
  page?: number
  limit?: number
}

export async function getPizzas(
  query: PizzaQuery = {}
): Promise<ListEnvelope<ApiPizza>> {
  const params = new URLSearchParams()

  if (query.search) params.set("search", query.search)
  if (query.category) params.set("category", query.category)
  if (query.available !== undefined) {
    params.set("available", String(query.available))
  }
  if (query.featured !== undefined) {
    params.set("featured", String(query.featured))
  }
  if (query.page) params.set("page", String(query.page))
  if (query.limit) params.set("limit", String(query.limit))

  const suffix = params.size > 0 ? `?${params.toString()}` : ""
  return request<ListEnvelope<ApiPizza>>(`/api/pizzas${suffix}`)
}

export function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price)
}
