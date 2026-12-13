"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Banknote, CreditCard, Loader2, ShoppingBag } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  extractApiError,
  formatPrice,
  type ApiErrorPayload,
  type ApiOrder,
  type ApiPizza,
} from "@/lib/api"
import { apiFetch } from "@/lib/api-client"
import { cn } from "@/lib/utils"

function isoDate(offsetDays = 0) {
  const date = new Date()
  date.setUTCHours(0, 0, 0, 0)
  date.setUTCDate(date.getUTCDate() + offsetDays)
  return date.toISOString().slice(0, 10)
}

type PaymentMethod = "stripe" | "cash"

/**
 * Single-pizza checkout supporting Stripe Checkout (card) and Cash on delivery.
 * The server recalculates the total from the database, so the preview here
 * cannot be tampered with.
 */
export function OrderForm({
  pizza,
  cancelled = false,
  activeDeliveryDates = [],
}: {
  pizza: ApiPizza
  cancelled?: boolean
  activeDeliveryDates?: string[]
}) {
  const router = useRouter()
  const [quantity, setQuantity] = React.useState(1)
  const [deliveryDate, setDeliveryDate] = React.useState(() => isoDate(1))
  const [paymentMethod, setPaymentMethod] =
    React.useState<PaymentMethod>("stripe")
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState<string | null>(null)

  const duplicateForDate = activeDeliveryDates.includes(deliveryDate)
  const total = Math.round(pizza.price * quantity * 100) / 100

  React.useEffect(() => {
    if (cancelled) {
      toast.info("Stripe checkout was cancelled — your order was not placed.")
    }
  }, [cancelled])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSuccess(null)

    if (duplicateForDate) {
      const message = `You already have an active order for ${pizza.name} on ${deliveryDate}. Cancel it or pick another delivery date.`
      setError(message)
      toast.error(message)
      return
    }

    const form = new FormData(event.currentTarget)
    const address = String(form.get("address") ?? "").trim()
    if (address.length < 5) {
      const message = "Enter a delivery address (at least 5 characters)."
      setError(message)
      toast.error(message)
      return
    }

    const body = {
      items: [{ pizzaId: pizza.id, quantity }],
      deliveryDate,
      address,
      phone: String(form.get("phone") ?? ""),
      notes: String(form.get("notes") ?? ""),
    }

    setPending(true)

    try {
      if (paymentMethod === "stripe") {
        const response = await apiFetch("/api/stripe/checkout/order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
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
          setPending(false)
          return
        }

        window.location.href = payload.data.url
        return
      }

      const response = await apiFetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const payload = (await response.json().catch(() => null)) as
        | (NonNullable<ApiErrorPayload> & { data?: ApiOrder })
        | null

      if (!response.ok || !payload?.data) {
        const message = extractApiError(
          payload,
          "Could not place your order."
        ).message
        setError(message)
        toast.error(message)
        setPending(false)
        return
      }

      setSuccess("Order placed successfully! Redirecting to order details…")
      toast.success("Order placed successfully!")
      router.push(`/orders/${payload.data.id}`)
      router.refresh()
    } catch {
      const message =
        "Could not reach the server. Is pizzonic-server running on port 8000?"
      setError(message)
      toast.error(message)
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {cancelled ? (
        <p
          role="status"
          className="rounded-md border border-highlight/40 bg-highlight/10 px-3 py-2 text-sm text-foreground"
        >
          Stripe checkout was cancelled — your order was not placed.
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

      {success ? (
        <p
          role="status"
          className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300"
        >
          {success}
        </p>
      ) : null}

      {duplicateForDate && !error ? (
        <p
          role="status"
          className="rounded-md border border-highlight/40 bg-highlight/10 px-3 py-2 text-sm text-foreground"
        >
          You already have an active order for {pizza.name} on {deliveryDate}.
          Choose another delivery date or cancel your existing order first.
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="quantity">Quantity</Label>
          <Input
            id="quantity"
            name="quantity"
            type="number"
            min={1}
            max={20}
            required
            value={quantity}
            onChange={(event) => {
              const next = Number(event.target.value)
              setQuantity(
                Number.isFinite(next) ? Math.min(20, Math.max(1, next)) : 1
              )
            }}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="deliveryDate">Delivery date</Label>
          <Input
            id="deliveryDate"
            name="deliveryDate"
            type="date"
            required
            min={isoDate()}
            max={isoDate(30)}
            value={deliveryDate}
            onChange={(event) => {
              setDeliveryDate(event.target.value)
              setError(null)
            }}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Delivery address</Label>
        <Input
          id="address"
          name="address"
          required
          minLength={5}
          maxLength={200}
          placeholder="184 Crust Avenue, Naples District, NY 10012"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="phone">Phone (optional)</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          maxLength={30}
          placeholder="+1 (555) 018-7246"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes for the kitchen (optional)</Label>
        <textarea
          id="notes"
          name="notes"
          rows={2}
          maxLength={500}
          placeholder="Extra basil, no chilli flakes."
          className="min-h-16 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Payment method</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {(
            [
              {
                id: "stripe" as const,
                label: "Card (Stripe)",
                hint: "Secure hosted checkout",
                icon: CreditCard,
              },
              {
                id: "cash" as const,
                label: "Cash on delivery",
                hint: "Pay at your door",
                icon: Banknote,
              },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setPaymentMethod(option.id)}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-3 text-left transition-all",
                paymentMethod === option.id
                  ? "border-primary bg-primary/8 shadow-xs"
                  : "border-border hover:bg-muted/50"
              )}
              aria-pressed={paymentMethod === option.id}
            >
              <option.icon
                className={cn(
                  "size-4 shrink-0",
                  paymentMethod === option.id
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
                aria-hidden="true"
              />
              <span className="min-w-0">
                <span className="block text-sm font-medium">{option.label}</span>
                <span className="block text-xs text-muted-foreground">
                  {option.hint}
                </span>
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-3">
        <span className="text-sm text-muted-foreground">
          {quantity} × {formatPrice(pizza.price)}
        </span>
        <span className="font-semibold text-brand">{formatPrice(total)}</span>
      </div>

      <Button
        type="submit"
        size="lg"
        className="w-full sm:w-auto"
        disabled={pending || duplicateForDate}
      >
        {pending ? (
          <Loader2 className="animate-spin" />
        ) : paymentMethod === "stripe" ? (
          <CreditCard />
        ) : (
          <ShoppingBag />
        )}
        {pending
          ? paymentMethod === "stripe"
            ? "Redirecting to Stripe…"
            : "Placing order…"
          : paymentMethod === "stripe"
            ? `Pay ${formatPrice(total)} with Stripe`
            : "Place cash order"}
      </Button>
    </form>
  )
}
