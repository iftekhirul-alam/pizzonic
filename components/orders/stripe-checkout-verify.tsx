"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { ButtonLink } from "@/components/ui/button-link"
import { extractApiError, type ApiErrorPayload, type ApiOrder } from "@/lib/api"
import { apiFetch } from "@/lib/api-client"

/**
 * Verifies a completed Stripe Checkout session with `pizzonic-server`, creates
 * the paid order idempotently, and forwards the customer to their receipt.
 */
export function StripeCheckoutVerify({ sessionId }: { sessionId: string }) {
  const router = useRouter()
  const [status, setStatus] = React.useState<"verifying" | "done" | "error">(
    sessionId ? "verifying" : "error"
  )
  const [orderId, setOrderId] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(
    sessionId ? null : "Missing Stripe checkout session id."
  )

  React.useEffect(() => {
    if (!sessionId) return
    let active = true

    apiFetch("/api/stripe/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    })
      .then(async (response) => {
        const payload = (await response.json().catch(() => null)) as
          | (NonNullable<ApiErrorPayload> & {
              data?: { kind?: string; order?: ApiOrder }
            })
          | null

        if (!active) return

        const id = payload?.data?.order?.id
        if (!response.ok || !id) {
          const message = extractApiError(
            payload,
            "Could not confirm your Stripe payment."
          ).message
          setError(message)
          toast.error(message)
          setStatus("error")
          return
        }

        setOrderId(id)
        setStatus("done")
        toast.success("Payment confirmed! Order sent to the kitchen.")
        router.replace(`/orders/${id}`)
        router.refresh()
      })
      .catch(() => {
        if (!active) return
        const message =
          "Could not reach the server. Is pizzonic-server running on port 8000?"
        setError(message)
        toast.error(message)
        setStatus("error")
      })

    return () => {
      active = false
    }
  }, [sessionId, router])

  if (status === "verifying") {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <Loader2 className="size-8 animate-spin text-primary" />
        <h1 className="text-xl font-semibold">Confirming your payment…</h1>
        <p className="text-sm text-muted-foreground">
          Hang tight while we verify your Stripe checkout and send the order to
          the kitchen.
        </p>
      </div>
    )
  }

  if (status === "done" && orderId) {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <CheckCircle2 className="size-8 text-success" />
        <h1 className="text-xl font-semibold">Payment confirmed!</h1>
        <p className="text-sm text-muted-foreground">
          Taking you to your order tracker now.
        </p>
        <ButtonLink href={`/orders/${orderId}`} className="mt-2">
          View order
        </ButtonLink>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-3 py-6 text-center">
      <AlertCircle className="size-8 text-destructive" />
      <h1 className="text-xl font-semibold">Could not confirm payment</h1>
      <p className="text-sm text-muted-foreground">
        {error ?? "Please check your orders page or try again."}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <ButtonLink href="/orders" variant="outline">
          My orders
        </ButtonLink>
        <ButtonLink href="/menu">Back to menu</ButtonLink>
      </div>
    </div>
  )
}
