"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Check, Loader2, X } from "lucide-react"
import { toast } from "sonner"

import { apiFetch } from "@/lib/api-client"
import type { ApiVendorApplication } from "@/lib/api"
import { formatDate } from "@/lib/format"
import { Button } from "@/components/ui/button"

/**
 * Admin review list: approve turns the applicant into a vendor (server-side,
 * through Better Auth); reject leaves them a customer who may apply again.
 */
export function VendorApplicationReview({
  applications,
}: {
  applications: ApiVendorApplication[]
}) {
  const router = useRouter()
  const [busy, setBusy] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  async function review(
    application: ApiVendorApplication,
    status: "approved" | "rejected"
  ) {
    setBusy(`${application.id}:${status}`)
    setError(null)

    try {
      const response = await apiFetch(
        `/api/vendor-applications/${application.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      )

      const payload = (await response.json().catch(() => null)) as
        | { error?: { message?: string } }
        | null

      if (!response.ok) {
        const message =
          payload?.error?.message ?? "Could not update this application."
        setError(message)
        toast.error(message)
        return
      }

      toast.success(
        status === "approved"
          ? `Approved ${application.restaurantName} as a vendor.`
          : `Rejected application for ${application.restaurantName}.`
      )
      router.refresh()
    } catch {
      const message =
        "Could not reach the server. Is pizzonic-server running on port 8000?"
      setError(message)
      toast.error(message)
    } finally {
      setBusy(null)
    }
  }

  if (applications.length === 0) {
    return (
      <div className="rounded-xl border border-dashed p-8 text-center">
        <p className="font-medium">No pending applications</p>
        <p className="mt-1 text-sm text-muted-foreground">
          New vendor requests will appear here for review.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {error ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      {applications.map((application) => (
        <article
          key={application.id}
          className="rounded-xl border bg-card p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-medium">{application.restaurantName}</h3>
              <p className="text-sm text-muted-foreground">
                {application.applicantName} · {application.applicantEmail}
              </p>
            </div>
            <span className="rounded-full border border-highlight/40 bg-highlight/10 px-2 py-0.5 text-xs font-medium">
              Submitted {formatDate(application.createdAt)}
            </span>
          </div>

          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground uppercase">
                Address
              </dt>
              <dd>{application.address}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground uppercase">Phone</dt>
              <dd>{application.phone}</dd>
            </div>
          </dl>

          {application.description ? (
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {application.description}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              size="sm"
              disabled={busy !== null}
              onClick={() => review(application, "approved")}
            >
              {busy === `${application.id}:approved` ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Check />
              )}
              Approve
            </Button>
            <Button
              size="sm"
              variant="destructive"
              disabled={busy !== null}
              onClick={() => review(application, "rejected")}
            >
              {busy === `${application.id}:rejected` ? (
                <Loader2 className="animate-spin" />
              ) : (
                <X />
              )}
              Reject
            </Button>
          </div>
        </article>
      ))}
    </div>
  )
}
