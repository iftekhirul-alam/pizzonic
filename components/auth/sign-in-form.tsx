"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { primaryRole } from "@/lib/auth-types"
import { dashboardPathFor } from "@/lib/roles"
import { AuthDivider, GoogleAuthButton } from "@/components/auth/google-auth-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

function safeNextPath(next: string | undefined) {
  // Only allow same-site absolute paths: "//evil.com" is protocol-relative.
  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return null
  }

  return next
}

export function SignInForm({ next }: { next?: string }) {
  const router = useRouter()
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSuccess(null)
    setPending(true)

    try {
      const { data, error: authError } = await authClient.signIn.email({
        email: email.trim(),
        password,
        rememberMe: true,
      })

      if (authError) {
        setError(authError.message ?? "Invalid email or password.")
        return
      }

      const explicitNext = safeNextPath(next)
      let target = explicitNext
      if (!target) {
        let signedInUser = data?.user as { role?: string | null } | undefined
        if (!signedInUser?.role) {
          const { data: sessionData } = await authClient.getSession()
          signedInUser = sessionData?.user as
            | { role?: string | null }
            | undefined
        }
        target = dashboardPathFor(primaryRole(signedInUser?.role))
      }

      setSuccess("Signed in successfully. Redirecting…")
      // The session store updates immediately; refreshing lets Server
      // Components (which cannot see the cookie change) re-render too.
      router.push(target)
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
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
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

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          aria-invalid={error ? true : undefined}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Your password"
        />
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : null}
        {pending ? "Signing in…" : "Sign in"}
      </Button>

      <AuthDivider />
      <GoogleAuthButton callbackPath={safeNextPath(next) ?? "/dashboard"} />
    </form>
  )
}
