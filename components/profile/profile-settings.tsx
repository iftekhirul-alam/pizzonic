"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { KeyRound, Laptop, Loader2, LogOut, User } from "lucide-react"
import { toast } from "sonner"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ImageInput } from "@/components/images/image-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { authClient } from "@/lib/auth-client"
import type { AuthUser } from "@/lib/auth-types"
import { formatDate } from "@/lib/format"
import { PASSWORD_HINT, PASSWORD_MIN_LENGTH, validatePassword } from "@/lib/password"

type SessionItem = {
  id: string
  token: string
  ipAddress?: string | null
  userAgent?: string | null
  expiresAt: string | Date
  createdAt: string | Date
}

type AccountItem = {
  id: string
  providerId: string
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

function summarizeDevice(userAgent: string | null | undefined) {
  if (!userAgent) return "Unknown device"
  if (/edg/i.test(userAgent)) return "Microsoft Edge"
  if (/chrome|crios/i.test(userAgent)) return "Chrome"
  if (/firefox|fxios/i.test(userAgent)) return "Firefox"
  if (/safari/i.test(userAgent)) return "Safari"
  return userAgent.slice(0, 48)
}

/**
 * Account settings backed directly by Better Auth: profile details, password
 * change (for credential accounts), and active session management.
 */
export function ProfileSettings({ user }: { user: AuthUser }) {
  return (
    <div className="space-y-8">
      <PersonalDetailsSection user={user} />
      <PasswordSection />
      <SessionsSection />
    </div>
  )
}

function PersonalDetailsSection({ user }: { user: AuthUser }) {
  const router = useRouter()
  const { refetch } = authClient.useSession()
  const [name, setName] = React.useState(user.name)
  const [image, setImage] = React.useState(user.image ?? "")
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [saved, setSaved] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSaved(false)

    const trimmedName = name.trim()
    const trimmedImage = image.trim()

    if (trimmedName.length < 2) {
      const message = "Name must be at least 2 characters."
      setError(message)
      toast.error(message)
      return
    }

    if (trimmedImage && !/^https?:\/\//i.test(trimmedImage)) {
      const message = "Avatar URL must start with http:// or https://."
      setError(message)
      toast.error(message)
      return
    }

    setPending(true)
    try {
      const { error: authError } = await authClient.updateUser({
        name: trimmedName,
        image: trimmedImage || null,
      })

      if (authError) {
        const message = authError.message ?? "Could not update your profile."
        setError(message)
        toast.error(message)
        return
      }

      await refetch()
      setSaved(true)
      toast.success("Profile details saved.")
      router.refresh()
    } catch {
      const message =
        "Could not reach the server. Is pizzonic-server running on port 8000?"
      setError(message)
      toast.error(message)
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <Avatar size="lg">
          {image ? <AvatarImage src={image} alt="" /> : null}
          <AvatarFallback>{initials(name || user.name)}</AvatarFallback>
        </Avatar>
        <div>
          <h2 className="flex items-center gap-2 font-medium">
            <User className="size-4 text-muted-foreground" aria-hidden="true" />
            Personal details
          </h2>
          <p className="text-sm text-muted-foreground">
            Update how your name and avatar appear across Pizzonic.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        {error ? (
          <p
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {error}
          </p>
        ) : null}

        {saved ? (
          <p
            role="status"
            className="rounded-md border border-success/30 bg-success/10 px-3 py-2 text-sm text-success"
          >
            Profile details saved.
          </p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="profile-name">Name</Label>
            <Input
              id="profile-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              minLength={2}
              maxLength={80}
              placeholder="Your name"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-email">Email</Label>
            <Input
              id="profile-email"
              type="email"
              value={user.email}
              disabled
              aria-describedby="profile-email-note"
            />
            <p id="profile-email-note" className="text-xs text-muted-foreground">
              Email changes are disabled on this build.
            </p>
          </div>
        </div>

        <ImageInput
          id="profile-image"
          label="Profile photo (optional)"
          value={image ? [image] : []}
          onChange={(urls) => setImage(urls[0] ?? "")}
          description="Upload a file to ImgBB or paste an image URL. Leave empty to show your initials."
        />

        <Button type="submit" disabled={pending}>
          {pending ? <Loader2 className="animate-spin" /> : null}
          {pending ? "Saving…" : "Save details"}
        </Button>
      </form>
    </section>
  )
}

function PasswordSection() {
  const [hasPassword, setHasPassword] = React.useState<boolean | null>(null)
  const [currentPassword, setCurrentPassword] = React.useState("")
  const [newPassword, setNewPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [revokeOtherSessions, setRevokeOtherSessions] = React.useState(true)
  const [pending, setPending] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [saved, setSaved] = React.useState(false)

  React.useEffect(() => {
    let active = true
    authClient
      .listAccounts()
      .then((result) => {
        if (!active) return
        const accounts = (result.data ?? []) as AccountItem[]
        setHasPassword(
          accounts.some((account) => account.providerId === "credential")
        )
      })
      .catch(() => {
        if (active) setHasPassword(true)
      })

    return () => {
      active = false
    }
  }, [])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSaved(false)

    if (!currentPassword) {
      const message = "Enter your current password."
      setError(message)
      toast.error(message)
      return
    }
    const passwordError = validatePassword(newPassword)
    if (passwordError) {
      setError(passwordError)
      toast.error(passwordError)
      return
    }
    if (newPassword !== confirmPassword) {
      const message = "New passwords do not match."
      setError(message)
      toast.error(message)
      return
    }

    setPending(true)
    try {
      const { error: authError } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions,
      })

      if (authError) {
        const message = authError.message ?? "Could not change your password."
        setError(message)
        toast.error(message)
        return
      }

      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
      setSaved(true)
      toast.success("Password updated.")
    } catch {
      const message =
        "Could not reach the server. Is pizzonic-server running on port 8000?"
      setError(message)
      toast.error(message)
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="rounded-xl border bg-card p-6 shadow-sm">
      <h2 className="flex items-center gap-2 font-medium">
        <KeyRound className="size-4 text-muted-foreground" aria-hidden="true" />
        Password
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Keep your account secure with a strong password.
      </p>

      {hasPassword === false ? (
        <p className="mt-4 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
          You signed in with Google, so there is no password attached to this
          account.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          {error ? (
            <p
              role="alert"
              className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </p>
          ) : null}

          {saved ? (
            <p
              role="status"
              className="rounded-md border border-success/30 bg-success/10 px-3 py-2 text-sm text-success"
            >
              Password updated.
            </p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="current-password">Current password</Label>
              <Input
                id="current-password"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-password">New password</Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                minLength={PASSWORD_MIN_LENGTH}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder={PASSWORD_HINT}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-new-password">Confirm new password</Label>
              <Input
                id="confirm-new-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={revokeOtherSessions}
              onChange={(event) => setRevokeOtherSessions(event.target.checked)}
              className="size-4 rounded border-input accent-primary"
            />
            Sign out of all other active devices
          </label>

          <Button type="submit" disabled={pending || hasPassword === null}>
            {pending ? <Loader2 className="animate-spin" /> : null}
            {pending ? "Updating…" : "Change password"}
          </Button>
        </form>
      )}
    </section>
  )
}

function SessionsSection() {
  const { data: current } = authClient.useSession()
  const [sessions, setSessions] = React.useState<SessionItem[]>([])
  const [loading, setLoading] = React.useState(true)
  const [busy, setBusy] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const fetchSessions = React.useCallback(async () => {
    const result = await authClient.listSessions()
    if (result.error) {
      throw new Error(result.error.message ?? "Could not load active sessions.")
    }
    return (result.data ?? []) as SessionItem[]
  }, [])

  const loadSessions = React.useCallback(async () => {
    setError(null)
    try {
      setSessions(await fetchSessions())
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not reach the server. Is pizzonic-server running on port 8000?"
      )
    } finally {
      setLoading(false)
    }
  }, [fetchSessions])

  React.useEffect(() => {
    let active = true
    fetchSessions()
      .then((items) => {
        if (!active) return
        setError(null)
        setSessions(items)
      })
      .catch((caught) => {
        if (!active) return
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not reach the server. Is pizzonic-server running on port 8000?"
        )
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [fetchSessions])

  async function revokeOne(token: string) {
    setBusy(token)
    setError(null)
    try {
      const { error: authError } = await authClient.revokeSession({ token })
      if (authError) {
        const message = authError.message ?? "Could not revoke session."
        setError(message)
        toast.error(message)
        return
      }
      toast.success("Session revoked.")
      await loadSessions()
    } catch {
      const message = "Could not reach the server."
      setError(message)
      toast.error(message)
    } finally {
      setBusy(null)
    }
  }

  async function revokeOthers() {
    setBusy("others")
    setError(null)
    try {
      const { error: authError } = await authClient.revokeOtherSessions()
      if (authError) {
        const message =
          authError.message ?? "Could not sign out other devices."
        setError(message)
        toast.error(message)
        return
      }
      toast.success("Signed out of all other devices.")
      await loadSessions()
    } catch {
      const message = "Could not reach the server."
      setError(message)
      toast.error(message)
    } finally {
      setBusy(null)
    }
  }

  const currentToken = current?.session?.token
  const hasOthers = sessions.some((item) => item.token !== currentToken)

  return (
    <section className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-medium">
            <Laptop className="size-4 text-muted-foreground" aria-hidden="true" />
            Active sessions
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Devices currently signed in to your Pizzonic account.
          </p>
        </div>

        {hasOthers ? (
          <Button
            variant="outline"
            size="sm"
            disabled={busy !== null}
            onClick={revokeOthers}
          >
            {busy === "others" ? (
              <Loader2 className="animate-spin" />
            ) : (
              <LogOut />
            )}
            Sign out other devices
          </Button>
        ) : null}
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="mt-4 h-16 animate-pulse rounded-lg bg-muted" />
      ) : sessions.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">
          No active sessions found.
        </p>
      ) : (
        <ul className="mt-4 divide-y rounded-lg border">
          {sessions.map((item) => {
            const isCurrent = item.token === currentToken
            return (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">
                      {summarizeDevice(item.userAgent)}
                    </p>
                    {isCurrent ? (
                      <span className="rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                        Current session
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {item.ipAddress ? `${item.ipAddress} · ` : ""}
                    Expires {formatDate(String(item.expiresAt))}
                  </p>
                </div>

                {!isCurrent ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive"
                    disabled={busy !== null}
                    onClick={() => revokeOne(item.token)}
                  >
                    {busy === item.token ? (
                      <Loader2 className="animate-spin" />
                    ) : (
                      "Revoke"
                    )}
                  </Button>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
