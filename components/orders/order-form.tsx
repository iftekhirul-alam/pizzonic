"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2, ShoppingBag } from "lucide-react"

import { API_URL } from "@/lib/api-url"
import {
  extractApiError,
  formatPrice,
  type ApiErrorPayload,
  type ApiOrder,
  type ApiPizza,
} from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

function isoDate(offsetDays = 0) {
  const date = new Date()
  date.setUTCHours(0, 0, 0, 0)
  date.setUTCDate(date.getUTCDate() + offsetDays)
  return date.toISOString().slice(0, 10)
}

/**
 * Single-pizza checkout. The server recalculates the total from the database,
 * so the price shown here is only a preview.
 */
export function OrderForm({ pizza }: { pizza: ApiPizza }) {
  const router = useRouter()
  const [quantity, setQuantity] = React.useState(1)
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const total = Math.round(pizza.price * quantity * 100) / 100

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setPending(true)

    const form = new FormData(event.currentTarget)
    const body = {
      items: [{ pizzaId: pizza.id, quantity }],
      deliveryDate: String(form.get("deliveryDate") ?? ""),
      address: String(form.get("address") ?? ""),
      phone: String(form.get("phone") ?? ""),
      notes: String(form.get("notes") ?? ""),
    }

    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      const payload = (await response.json().catch(() => null)) as
        | (NonNullable<ApiErrorPayload> & { data?: ApiOrder })
        | null

      if (!response.ok || !payload?.data) {
        setError(
          extractApiError(payload, "Could not place your order.").message
        )
        return
      }

      router.push(`/orders/${payload.data.id}`)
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
              setQuantity(Number.isFinite(next) ? Math.min(20, Math.max(1, next)) : 1)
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
            defaultValue={isoDate(1)}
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

      <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-3">
        <span className="text-sm text-muted-foreground">
          {quantity} × {formatPrice(pizza.price)}
        </span>
        <span className="font-semibold text-brand">{formatPrice(total)}</span>
      </div>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : <ShoppingBag />}
        {pending ? "Placing order…" : "Place order"}
      </Button>
    </form>
  )
}
