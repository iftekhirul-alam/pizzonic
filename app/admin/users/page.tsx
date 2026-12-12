import type { Metadata } from "next"
import Link from "next/link"

import { AdminUserActions } from "@/components/admin/admin-user-actions"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { VendorApplicationReview } from "@/components/vendor/vendor-application-review"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Input } from "@/components/ui/input"
import {
  type ApiAdminUser,
  type ApiVendorApplication,
} from "@/lib/api"
import type { UserRole } from "@/lib/auth-types"
import { formatDate } from "@/lib/format"
import { getAdminUsers, getVendorApplications } from "@/lib/server-api"
import { requireRole } from "@/lib/server-session"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Users" }

type SearchParams = {
  search?: string | string[]
  role?: string | string[]
}

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? ""
}

const roleStyles: Record<UserRole, string> = {
  customer: "border-border bg-muted text-muted-foreground",
  vendor: "border-highlight/40 bg-highlight/10 text-foreground",
  admin: "border-brand/30 bg-brand/10 text-brand",
}

function RoleBadge({ role }: { role: UserRole }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize",
        roleStyles[role]
      )}
    >
      {role}
    </span>
  )
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const session = await requireRole(["admin"], "/admin/users")
  const filters = await searchParams
  const search = first(filters.search)
  const roleParam = first(filters.role)
  const role = ["customer", "vendor", "admin"].includes(roleParam)
    ? (roleParam as UserRole)
    : undefined

  let pending: ApiVendorApplication[] = []
  let users: ApiAdminUser[] = []
  let applicationsError = false
  let usersError = false

  try {
    pending = await getVendorApplications("pending")
  } catch {
    applicationsError = true
  }

  try {
    users = await getAdminUsers({ search, role })
  } catch {
    usersError = true
  }

  const filtered = Boolean(search || role)
  const roleFilters: { label: string; value?: UserRole }[] = [
    { label: "All" },
    { label: "Customers", value: "customer" },
    { label: "Vendors", value: "vendor" },
    { label: "Admins", value: "admin" },
  ]

  function filterHref(nextRole?: UserRole) {
    const params = new URLSearchParams()
    if (search) params.set("search", search)
    if (nextRole) params.set("role", nextRole)
    const suffix = params.size > 0 ? `?${params.toString()}` : ""
    return `/admin/users${suffix}`
  }

  return (
    <DashboardShell
      role="Admin"
      title="Registered users"
      description="Approve restaurant applications and manage every customer and vendor account."
      actions={
        <ButtonLink href="/admin/transactions" variant="outline">
          Transactions
        </ButtonLink>
      }
    >
      <section>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-medium">Vendor applications</h2>
            <p className="text-sm text-muted-foreground">
              Approving an application turns that customer into a vendor.
            </p>
          </div>
          <span className="rounded-full border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            {pending.length} pending
          </span>
        </div>

        <div className="mt-4">
          {applicationsError ? (
            <p
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              Could not load applications. Is pizzonic-server running on port
              8000?
            </p>
          ) : (
            <VendorApplicationReview applications={pending} />
          )}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-medium">All users</h2>
            <p className="text-sm text-muted-foreground">
              Search by name or email, then filter by role.
            </p>
          </div>
          {users.length > 0 ? (
            <p className="text-sm text-muted-foreground">
              {users.length} account{users.length === 1 ? "" : "s"}
            </p>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {roleFilters.map((filter) => {
            const active =
              filter.value === undefined ? !role : role === filter.value
            return (
              <Link
                key={filter.label}
                href={filterHref(filter.value)}
                className={cn(
                  "rounded-full border px-3 py-1 text-sm transition-colors",
                  active
                    ? "border-brand/40 bg-brand/10 font-medium text-brand"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
              >
                {filter.label}
              </Link>
            )
          })}
        </div>

        <form
          action="/admin/users"
          method="get"
          className="mt-3 flex flex-wrap gap-2"
        >
          {role ? <input type="hidden" name="role" value={role} /> : null}
          <Input
            name="search"
            defaultValue={search}
            placeholder="Search name or email"
            className="max-w-xs"
            aria-label="Search users"
          />
          <Button type="submit" variant="outline">
            Search
          </Button>
          {filtered ? (
            <ButtonLink href="/admin/users" variant="ghost">
              Clear
            </ButtonLink>
          ) : null}
        </form>

        <div className="mt-4">
          {usersError ? (
            <p
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              Could not load users. Is pizzonic-server running on port 8000?
            </p>
          ) : users.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center">
              <p className="font-medium">No accounts match</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {filtered
                  ? "Try a different search or clear the filters."
                  : "Accounts will appear here as people sign up."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="border-b bg-muted/50 text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium">User</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                    <th className="px-4 py-3 font-medium">Joined</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Manage</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {users.map((user) => (
                    <tr key={user.id} className="align-top">
                      <td className="px-4 py-3">
                        <p className="font-medium">{user.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {user.roles.length === 0 ? (
                            <RoleBadge role="customer" />
                          ) : (
                            user.roles.map((entry) => (
                              <RoleBadge key={entry} role={entry} />
                            ))
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">{formatDate(user.createdAt)}</td>
                      <td className="px-4 py-3">
                        {user.banned ? (
                          <span className="inline-flex items-center rounded-full border border-destructive/30 bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                            Banned
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <AdminUserActions
                          user={user}
                          isSelf={user.id === session.id}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </DashboardShell>
  )
}
