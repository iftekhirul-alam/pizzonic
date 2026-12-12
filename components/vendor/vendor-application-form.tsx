"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CheckCircle2, Clock3, Loader2, XCircle } from "lucide-react"

import { API_URL } from "@/lib/api-url"
import type { ApiVendorApplication } from "@/lib/api"
import { formatDate } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const statusStyles = {
  pending: {
    label: "Under review",
    icon: Clock3,
    className: "border-highlight/40 bg-highlight/10 text-foreground",
  },
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    className: "border-success/30 bg-success/10 text-success",
  },
  rejected: {
    label: "Not approved",
    icon: XCircle,
    className: "border-destructive/30 bg-destructive/10 text-destructive",
  },
} as const

/**
 * Customer-side application form.
 *
 * Submitting never changes the role — it only files (or re-files) a request.
 * The admin decides, and only then does the account become a vendor.
 */
export function VendorApplicationForm({
  application,
}: {
  application: ApiVendorApplication | null
}) {
  const router = useRouter()
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  if (application?.status === "pending") {
    const style = statusStyles.pending
    return (
      <div className="rounded-lg border border-highlight/40 bg-highlight/5 p-4">
        <p className="flex items-center gap-2 text-sm font-medium">
          <style.icon className="size-4" aria-hidden="true" />
          Application under review
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {application.restaurantName} · submitted{" "}
          {formatDate(application.createdAt)}. An admin will approve or reject
          it; you keep full customer access meanwhile.
        </p>
      </div>
    )
  }

  if (application?.status === "approved") {
    return (
      <div className="rounded-lg border border-success/30 bg-success/5 p-4 text-sm">
        Your vendor account is approved. Open the vendor dashboard to continue.
      </div>
    )
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setPending(true)

    const form = new FormData(event.currentTarget)
    const body = {
      restaurantName: String(form.get("restaurantName") ?? ""),
      description: String(form.get("description") ?? ""),
      address: String(form.get("address") ?? ""),
      phone: String(form.get("phone") ?? ""),
    }

    try {
      const response = await fetch(`${API_URL}/api/vendor-applications`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const payload = (await response.json().catch(() => null)) as
        | { error?: { message?: string } }
        | null

      if (!response.ok) {
        setError(payload?.error?.message ?? "Could not submit your application.")
        return
      }

      router.refresh()
    } catch {
      setError(
        "Could not reach the server. Is pizzonic-server running on port 8000?"
      )
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {application?.status === "rejected" ? (
        <p
          role="status"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          Your previous application was not approved. Update the details and
          submit it again.
        </p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="restaurantName">Restaurant name</Label>
          <Input
            id="restaurantName"
            name="restaurantName"
            required
            minLength={2}
            maxLength={80}
            defaultValue={application?.restaurantName ?? ""}
            placeholder="Pizzonic Downtown"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            required
            minLength={7}
            maxLength={30}
            defaultValue={application?.phone ?? ""}
            placeholder="+1 (555) 018-7246"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Input
          id="address"
          name="address"
          required
          minLength={5}
          maxLength={200}
          defaultValue={application?.address ?? ""}
          placeholder="184 Crust Avenue, Naples District, NY 10012"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">About the restaurant</Label>
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={1000}
          defaultValue={application?.description ?? ""}
          placeholder="Wood-fired Neapolitan pizza, open 11:00–23:00, delivery within 5 km."
          className="min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : null}
        {pending ? "Submitting…" : "Submit application"}
      </Button>
    </form>
  )
}
