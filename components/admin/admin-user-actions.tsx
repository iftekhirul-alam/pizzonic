"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { apiFetch } from "@/lib/api-client"
import type { ApiAdminUser } from "@/lib/api"
import { Button } from "@/components/ui/button"

/**
 * Server-side rules are authoritative; these buttons only mirror them so an
 * admin is not offered an action that will be refused.
 */
export function AdminUserActions({
  user,
  isSelf,
}: {
  user: ApiAdminUser
  isSelf: boolean
}) {
  const router = useRouter()
  const [busy, setBusy] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  if (isSelf) {
    return <p className="text-xs text-muted-foreground">This is you</p>
  }

  if (user.role === "admin") {
    return <p className="text-xs text-muted-foreground">Protected</p>
  }

  async function run(action: string, confirmMessage: string) {
    if (!window.confirm(confirmMessage)) {
      return
    }

    setBusy(action)
    setError(null)

    try {
      const response = await apiFetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      })

      const payload = (await response.json().catch(() => null)) as
        | { error?: { message?: string } }
        | null

      if (!response.ok) {
        const message =
          payload?.error?.message ?? "Could not update this account."
        setError(message)
        toast.error(message)
        return
      }

      const actionMessages: Record<string, string> = {
        ban: `Banned ${user.email}.`,
        unban: `Restored access for ${user.email}.`,
        demote: `Moved ${user.name} back to customer.`,
      }
      toast.success(actionMessages[action] ?? "Account updated.")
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
    <div className="space-y-1.5">
      <div className="flex flex-wrap gap-2">
        {user.banned ? (
          <Button
            size="sm"
            variant="outline"
            disabled={busy !== null}
            onClick={() => run("unban", `Restore access for ${user.email}?`)}
          >
            {busy === "unban" ? <Loader2 className="animate-spin" /> : null}
            Unban
          </Button>
        ) : (
          <Button
            size="sm"
            variant="destructive"
            disabled={busy !== null}
            onClick={() =>
              run(
                "ban",
                `Ban ${user.email}? They will be signed out and unable to sign in.`
              )
            }
          >
            {busy === "ban" ? <Loader2 className="animate-spin" /> : null}
            Ban
          </Button>
        )}

        {user.role === "vendor" ? (
          <Button
            size="sm"
            variant="outline"
            disabled={busy !== null}
            onClick={() =>
              run(
                "demote",
                `Close ${user.name}'s restaurant and move them back to customer?`
              )
            }
          >
            {busy === "demote" ? <Loader2 className="animate-spin" /> : null}
            Demote to customer
          </Button>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
