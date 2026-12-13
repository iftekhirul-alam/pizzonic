"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CheckCircle2, Clock3, Loader2, XCircle } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  extractApiError,
  type ApiErrorPayload,
  type ApiVendorApplication,
} from "@/lib/api"
import { apiFetch } from "@/lib/api-client"
import { formatDate } from "@/lib/format"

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

type FieldName = "restaurantName" | "phone" | "address" | "description"

function validateApplication(values: Record<FieldName, string>) {
  const errors: Partial<Record<FieldName, string>> = {}

  if (values.restaurantName.trim().length < 2) {
    errors.restaurantName = "Restaurant name must be at least 2 characters."
  }
  if (values.phone.trim().length < 5) {
    errors.phone = "Enter a contact phone number (at least 5 characters)."
  }
  if (values.address.trim().length < 3) {
    errors.address = "Enter your restaurant address (at least 3 characters)."
  }
  if (values.description.trim().length > 1000) {
    errors.description = "Description must be 1000 characters or fewer."
  }

  return errors
}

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
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {}
  )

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
    const style = statusStyles.approved
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-success/30 bg-success/5 p-4 text-sm">
        <p className="flex items-center gap-2 font-medium">
          <style.icon className="size-4 text-success" aria-hidden="true" />
          Your vendor account is approved!
        </p>
        <ButtonLink href="/vendor" size="sm">
          Open vendor dashboard
        </ButtonLink>
      </div>
    )
  }

  function clearFieldError(name: FieldName) {
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const form = new FormData(event.currentTarget)
    const body = {
      restaurantName: String(form.get("restaurantName") ?? ""),
      description: String(form.get("description") ?? ""),
      address: String(form.get("address") ?? ""),
      phone: String(form.get("phone") ?? ""),
    }

    const clientErrors = validateApplication(body)
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors)
      const message = "Please fix the highlighted fields below."
      setError(message)
      toast.error(message)
      return
    }

    setFieldErrors({})
    setPending(true)

    try {
      const response = await apiFetch("/api/vendor-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const payload = (await response.json().catch(() => null)) as ApiErrorPayload

      if (!response.ok) {
        const parsed = extractApiError(
          payload,
          "Could not submit your application."
        )
        setError(parsed.message)
        setFieldErrors(parsed.fieldErrors)
        toast.error(parsed.message)
        return
      }

      toast.success("Vendor application submitted for review!")
      router.refresh()
    } catch {
      const message =
        "Could not reach the server. Is pizzonic-server running on port 8000?"
      setError(message)
      toast.error(message)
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
          <Label htmlFor="restaurantName">
            Restaurant name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="restaurantName"
            name="restaurantName"
            required
            minLength={2}
            maxLength={80}
            defaultValue={application?.restaurantName ?? ""}
            placeholder="Pizzonic Downtown"
            aria-invalid={Boolean(fieldErrors.restaurantName) || undefined}
            onChange={() => clearFieldError("restaurantName")}
          />
          {fieldErrors.restaurantName ? (
            <p className="text-xs text-destructive">
              {fieldErrors.restaurantName}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">
            Contact phone <span className="text-destructive">*</span>
          </Label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            required
            minLength={5}
            maxLength={30}
            defaultValue={application?.phone ?? ""}
            placeholder="+1 (555) 018-7246"
            aria-invalid={Boolean(fieldErrors.phone) || undefined}
            onChange={() => clearFieldError("phone")}
          />
          {fieldErrors.phone ? (
            <p className="text-xs text-destructive">{fieldErrors.phone}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">
          Street address <span className="text-destructive">*</span>
        </Label>
        <Input
          id="address"
          name="address"
          required
          minLength={3}
          maxLength={200}
          defaultValue={application?.address ?? ""}
          placeholder="184 Crust Avenue, Naples District, NY 10012"
          aria-invalid={Boolean(fieldErrors.address) || undefined}
          onChange={() => clearFieldError("address")}
        />
        {fieldErrors.address ? (
          <p className="text-xs text-destructive">{fieldErrors.address}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">About the restaurant (optional)</Label>
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={1000}
          defaultValue={application?.description ?? ""}
          placeholder="Wood-fired Neapolitan pizza, open 11:00–23:00, delivery within 5 km."
          aria-invalid={Boolean(fieldErrors.description) || undefined}
          onChange={() => clearFieldError("description")}
          className="min-h-20 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
        />
        {fieldErrors.description ? (
          <p className="text-xs text-destructive">{fieldErrors.description}</p>
        ) : null}
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : null}
        {pending ? "Submitting…" : "Submit application"}
      </Button>
    </form>
  )
}
