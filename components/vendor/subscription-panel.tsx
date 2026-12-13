"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Check, Crown, Loader2, Sparkles } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  extractApiError,
  type ApiErrorPayload,
  type ApiVendorProfile,
} from "@/lib/api"
import { apiFetch } from "@/lib/api-client"
import { formatDate } from "@/lib/format"
import {
  FREE_MENU_LIMIT,
  PREMIUM_PRICE_LABEL,
  premiumBenefits,
} from "@/lib/plans"

/**
 * Free vs Premium backed by Stripe Checkout (`mode: "subscription"`).
 * When returning from Stripe (`checkout=success&session_id=...`), this panel
 * verifies the session with `pizzonic-server` so local dev activates Premium
 * immediately without needing a webhook tunnel.
 */
export function SubscriptionPanel({
  profile,
  menuCount,
  checkoutStatus,
  sessionId,
}: {
  profile: ApiVendorProfile
  menuCount: number
  checkoutStatus?: string
  sessionId?: string
}) {
  const router = useRouter()
  const [pending, setPending] = React.useState<"upgrade" | "cancel" | null>(null)
  const [verifying, setVerifying] = React.useState(
    Boolean(checkoutStatus === "success" && sessionId && profile.plan !== "premium")
  )
  const [notice, setNotice] = React.useState<string | null>(
    checkoutStatus === "cancelled"
      ? "Stripe checkout was cancelled — your plan was not changed."
      : null
  )
  const [error, setError] = React.useState<string | null>(null)

  const isPremium = profile.plan === "premium"

  React.useEffect(() => {
    if (checkoutStatus === "cancelled") {
      toast.info("Stripe checkout was cancelled — your plan was not changed.")
    }
  }, [checkoutStatus])

  React.useEffect(() => {
    if (checkoutStatus !== "success" || !sessionId || isPremium) {
      return
    }

    let active = true

    apiFetch("/api/stripe/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    })
      .then(async (response) => {
        const payload = (await response.json().catch(() => null)) as ApiErrorPayload
        if (!active) return

        if (!response.ok) {
          const message = extractApiError(
            payload,
            "Could not confirm your Premium payment."
          ).message
          setError(message)
          toast.error(message)
          return
        }

        const successMessage =
          "Welcome to Vendor Premium! Unlimited menu items unlocked."
        setNotice(successMessage)
        toast.success(successMessage)
        router.replace("/vendor#subscription")
        router.refresh()
      })
      .catch(() => {
        if (active) {
          const message =
            "Could not reach the server. Is pizzonic-server running on port 8000?"
          setError(message)
          toast.error(message)
        }
      })
      .finally(() => {
        if (active) setVerifying(false)
      })

    return () => {
      active = false
    }
  }, [checkoutStatus, sessionId, isPremium, router])

  async function upgradeWithStripe() {
    setPending("upgrade")
    setError(null)
    setNotice(null)

    try {
      const response = await apiFetch("/api/stripe/checkout/subscription", {
        method: "POST",
      })

      const payload = (await response.json().catch(() => null)) as
        | (NonNullable<ApiErrorPayload> & { data?: { url?: string } })
        | null

      if (!response.ok || !payload?.data?.url) {
        const message = extractApiError(
          payload,
          "Could not start Stripe checkout."
        ).message
        setError(message)
        toast.error(message)
        setPending(null)
        return
      }

      window.location.href = payload.data.url
    } catch {
      const message =
        "Could not reach the server. Is pizzonic-server running on port 8000?"
      setError(message)
      toast.error(message)
      setPending(null)
    }
  }

  async function cancelPlan() {
    setPending("cancel")
    setError(null)
    setNotice(null)

    try {
      const response = await apiFetch("/api/vendor/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      })

      const payload = (await response.json().catch(() => null)) as ApiErrorPayload

      if (!response.ok) {
        const message = extractApiError(
          payload,
          "Could not cancel your plan."
        ).message
        setError(message)
        toast.error(message)
        return
      }

      const cancelledMessage =
        "Premium subscription cancelled. You are now on the Free plan."
      setNotice(cancelledMessage)
      toast.success(cancelledMessage)
      router.refresh()
    } catch {
      const message =
        "Could not reach the server. Is pizzonic-server running on port 8000?"
      setError(message)
      toast.error(message)
    } finally {
      setPending(null)
    }
  }

  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-medium">
            Subscription
            {isPremium ? <Crown className="size-4 text-highlight" /> : null}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {isPremium
              ? `Premium (${PREMIUM_PRICE_LABEL}) since ${profile.premiumSince ? formatDate(profile.premiumSince) : "today"}.`
              : `Free plan · ${menuCount} of ${FREE_MENU_LIMIT} menu items used.`}
          </p>
        </div>

        <span
          className={
            isPremium
              ? "inline-flex items-center gap-1 rounded-full bg-highlight px-2.5 py-0.5 text-xs font-semibold text-highlight-foreground"
              : "rounded-full border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground"
          }
        >
          {isPremium ? (
            <>
              <Sparkles className="size-3" aria-hidden="true" />
              Premium
            </>
          ) : (
            "Free"
          )}
        </span>
      </div>

      {!isPremium ? (
        <div className="mt-4">
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-highlight"
              style={{
                width: `${Math.min(100, (menuCount / FREE_MENU_LIMIT) * 100)}%`,
              }}
            />
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {menuCount >= FREE_MENU_LIMIT
              ? "You have reached the Free plan limit. Upgrade to add more pizzas."
              : `${FREE_MENU_LIMIT - menuCount} item${FREE_MENU_LIMIT - menuCount === 1 ? "" : "s"} left on the Free plan.`}
          </p>
        </div>
      ) : null}

      <ul className="mt-4 grid gap-2 text-sm">
        {premiumBenefits.map((benefit) => (
          <li key={benefit} className="flex items-start gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-success" />
            <span>{benefit}</span>
          </li>
        ))}
      </ul>

      {verifying ? (
        <p className="mt-4 flex items-center gap-2 rounded-md border bg-muted/60 px-3 py-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Confirming your Stripe subscription…
        </p>
      ) : null}

      {notice ? (
        <p
          role="status"
          className="mt-4 rounded-md border border-success/30 bg-success/10 px-3 py-2 text-sm text-success"
        >
          {notice}
        </p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {isPremium ? (
          <Button
            variant="outline"
            disabled={pending !== null || verifying}
            onClick={cancelPlan}
          >
            {pending === "cancel" ? <Loader2 className="animate-spin" /> : null}
            Cancel Premium
          </Button>
        ) : (
          <Button
            disabled={pending !== null || verifying}
            onClick={upgradeWithStripe}
          >
            {pending === "upgrade" ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Crown />
            )}
            {pending === "upgrade"
              ? "Redirecting to Stripe…"
              : `Upgrade to Premium (${PREMIUM_PRICE_LABEL})`}
          </Button>
        )}
        <p className="text-xs text-muted-foreground">
          Billed securely via Stripe Checkout. Cancel anytime.
        </p>
      </div>
    </div>
  )
}
