"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Check, Crown, Loader2, Sparkles } from "lucide-react"

import { API_URL } from "@/lib/api-url"
import type { ApiVendorProfile } from "@/lib/api"
import { formatDate } from "@/lib/format"
import { FREE_MENU_LIMIT, premiumBenefits } from "@/lib/plans"
import { Button } from "@/components/ui/button"

/**
 * Free vs Premium. Upgrading is instant here because the project has no payment
 * processor; the server checks the plan for menu limits and homepage placement.
 */
export function SubscriptionPanel({
  profile,
  menuCount,
}: {
  profile: ApiVendorProfile
  menuCount: number
}) {
  const router = useRouter()
  const [pending, setPending] = React.useState<"upgrade" | "cancel" | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const isPremium = profile.plan === "premium"

  async function changePlan(action: "upgrade" | "cancel") {
    setPending(action)
    setError(null)

    try {
      const response = await fetch(`${API_URL}/api/vendor/subscription`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      })

      const payload = (await response.json().catch(() => null)) as
        | { error?: { message?: string } }
        | null

      if (!response.ok) {
        setError(payload?.error?.message ?? "Could not change your plan.")
        return
      }

      router.refresh()
    } catch {
      setError(
        "Could not reach the server. Is pizzonic-server running on port 8000?"
      )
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
              ? `Premium since ${profile.premiumSince ? formatDate(profile.premiumSince) : "today"}.`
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
            disabled={pending !== null}
            onClick={() => changePlan("cancel")}
          >
            {pending === "cancel" ? <Loader2 className="animate-spin" /> : null}
            Cancel Premium
          </Button>
        ) : (
          <Button
            disabled={pending !== null}
            onClick={() => changePlan("upgrade")}
          >
            {pending === "upgrade" ? (
              <Loader2 className="animate-spin" />
            ) : (
              <Crown />
            )}
            Upgrade to Premium
          </Button>
        )}
        <p className="text-xs text-muted-foreground">
          Demo plan change — no payment is taken.
        </p>
      </div>
    </div>
  )
}
