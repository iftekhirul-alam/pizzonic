import type { Metadata } from "next"

import { StripeCheckoutVerify } from "@/components/orders/stripe-checkout-verify"
import { requireRole } from "@/lib/server-session"

export const metadata: Metadata = { title: "Payment Confirmation" }

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? ""
}

export default async function OrderCheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>
}) {
  const params = await searchParams
  const sessionId = first(params.session_id)

  await requireRole(
    ["customer", "vendor"],
    sessionId
      ? `/orders/checkout/success?session_id=${encodeURIComponent(sessionId)}`
      : "/orders/checkout/success"
  )

  return (
    <div className="mx-auto w-full max-w-md px-4 py-20">
      <div className="rounded-2xl border bg-card p-6 shadow-sm">
        <StripeCheckoutVerify sessionId={sessionId} />
      </div>
    </div>
  )
}
