"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { apiFetch } from "@/lib/api-client"
import type { OrderStatus } from "@/lib/api"
import type { UserRole } from "@/lib/auth-types"
import { Button } from "@/components/ui/button"

type Action = {
  action: string
  label: string
  variant?: "default" | "outline" | "destructive"
  confirm?: string
}

/**
 * The buttons available depend on the viewer and the current status. The server
 * validates every transition again, so this is guidance, not the gate.
 */
function actionsFor(role: UserRole, status: OrderStatus): Action[] {
  if (role === "customer") {
    return status === "pending"
      ? [
          {
            action: "cancel",
            label: "Cancel order",
            variant: "destructive",
            confirm: "Cancel this order?",
          },
        ]
      : []
  }

  switch (status) {
    case "pending":
      return [
        { action: "accept", label: "Accept" },
        {
          action: "reject",
          label: "Reject",
          variant: "destructive",
          confirm: "Reject this order?",
        },
      ]
    case "accepted":
      return [{ action: "prepare", label: "Start preparing" }]
    case "preparing":
      return [{ action: "dispatch", label: "Out for delivery" }]
    case "out_for_delivery":
      return [{ action: "deliver", label: "Mark delivered" }]
    default:
      return []
  }
}

export function OrderActions({
  orderId,
  status,
  role,
}: {
  orderId: string
  status: OrderStatus
  role: UserRole
}) {
  const router = useRouter()
  const [busy, setBusy] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const actions = actionsFor(role, status)
  if (actions.length === 0) {
    return error ? (
      <p role="alert" className="text-sm text-destructive">
        {error}
      </p>
    ) : null
  }

  async function run(action: string, confirmMessage?: string) {
    if (confirmMessage && !window.confirm(confirmMessage)) {
      return
    }

    setBusy(action)
    setError(null)

    try {
      const response = await apiFetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      })

      const payload = (await response.json().catch(() => null)) as
        | { error?: { message?: string } }
        | null

      if (!response.ok) {
        const message =
          payload?.error?.message ?? "Could not update this order."
        setError(message)
        toast.error(message)
        return
      }

      const actionMessages: Record<string, string> = {
        accept: "Order accepted.",
        reject: "Order rejected.",
        prepare: "Order marked as preparing.",
        dispatch: "Order marked as out for delivery.",
        deliver: "Order marked as delivered.",
        cancel: "Order cancelled.",
      }
      toast.success(actionMessages[action] ?? "Order updated.")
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

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {actions.map((item) => (
          <Button
            key={item.action}
            size="sm"
            variant={item.variant ?? "default"}
            disabled={busy !== null}
            onClick={() => run(item.action, item.confirm)}
          >
            {busy === item.action ? <Loader2 className="animate-spin" /> : null}
            {item.label}
          </Button>
        ))}
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
