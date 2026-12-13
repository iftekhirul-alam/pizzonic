"use client"

import * as React from "react"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"

import { GoogleIcon } from "@/components/brand/google-icon"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"

/**
 * Starts the Better Auth Google OAuth flow. Better Auth redirects the browser
 * to Google, then back to `/api/auth/callback/google` on the server, and
 * finally to `callbackURL` on this origin.
 */
export function GoogleAuthButton({
  label = "Continue with Google",
  callbackPath = "/dashboard",
}: {
  label?: string
  callbackPath?: string
}) {
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleClick() {
    setError(null)
    setPending(true)

    try {
      const { error: authError } = await authClient.signIn.social({
        provider: "google",
        // Absolute URL: the callback runs on the API origin (port 8000),
        // which must send the user back to the site (port 3000).
        callbackURL: `${window.location.origin}${callbackPath}`,
      })

      if (authError) {
        // Better Auth answers PROVIDER_NOT_FOUND when the server has no
        // GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET configured.
        const notConfigured =
          authError.code === "PROVIDER_NOT_FOUND" ||
          /provider not found/i.test(authError.message ?? "")

        const message = notConfigured
          ? "Google sign-in isn't configured yet. Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET to pizzonic-server/.env.local, then restart the server."
          : (authError.message ?? "Could not start Google sign-in.")
        setError(message)
        toast.error(message)
        setPending(false)
      }
      // On success the browser leaves this page for Google.
    } catch {
      const message =
        "Could not reach the server. Is pizzonic-server running on port 8000?"
      setError(message)
      toast.error(message)
      setPending(false)
    }
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={handleClick}
        disabled={pending}
      >
        {pending ? <Loader2 className="animate-spin" /> : <GoogleIcon />}
        {pending ? "Redirecting to Google…" : label}
      </Button>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export function AuthDivider() {
  return (
    <div className="relative">
      <div className="absolute inset-0 flex items-center">
        <span className="w-full border-t" />
      </div>
      <div className="relative flex justify-center text-xs uppercase">
        <span className="bg-card px-2 text-muted-foreground">or</span>
      </div>
    </div>
  )
}
