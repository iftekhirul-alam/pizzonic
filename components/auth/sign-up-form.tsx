"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2, Store, User } from "lucide-react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth-client"
import { PASSWORD_HINT, PASSWORD_MIN_LENGTH, validatePassword } from "@/lib/password"
import { dashboardPathFor } from "@/lib/roles"
import { cn } from "@/lib/utils"
import { AuthDivider, GoogleAuthButton } from "@/components/auth/google-auth-button"
import { ImageInput } from "@/components/images/image-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type SignupRole = "customer" | "vendor"

const ROLE_OPTIONS: {
  value: SignupRole
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
}[] = [
  {
    value: "customer",
    title: "Customer",
    description: "Browse menus and place pizza orders",
    icon: User,
  },
  {
    value: "vendor",
    title: "Vendor",
    description: "List pizzas and manage restaurant orders",
    icon: Store,
  },
]

export function SignUpForm() {
  const router = useRouter()
  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [role, setRole] = React.useState<SignupRole>("customer")
  const [images, setImages] = React.useState<string[]>([])
  const [password, setPassword] = React.useState("")
  const [confirm, setConfirm] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [success, setSuccess] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSuccess(null)

    if (name.trim().length < 2) {
      const message = "Please enter your full name."
      setError(message)
      toast.error(message)
      return
    }

    const passwordError = validatePassword(password)
    if (passwordError) {
      setError(passwordError)
      toast.error(passwordError)
      return
    }

    if (password !== confirm) {
      const message = "Passwords do not match."
      setError(message)
      toast.error(message)
      return
    }

    setPending(true)

    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        ...(images[0] ? { image: images[0] } : {}),
        role,
      } as Parameters<typeof authClient.signUp.email>[0] & { role: SignupRole }

      const { error: authError } = await authClient.signUp.email(payload)

      if (authError) {
        const message = authError.message ?? "Could not create your account."
        setError(message)
        toast.error(message)
        return
      }

      setSuccess("Account created successfully! Redirecting to your dashboard…")
      toast.success("Account created! Welcome to Pizzonic.")
      router.push(dashboardPathFor(role))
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
        <Label>Account role</Label>
        <div
          role="radiogroup"
          aria-label="Account role"
          className="grid grid-cols-2 gap-3"
        >
          {ROLE_OPTIONS.map((option) => {
            const selected = role === option.value
            const Icon = option.icon
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={pending}
                onClick={() => setRole(option.value)}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-lg border p-3 text-left transition-colors",
                  selected
                    ? "border-primary bg-primary/5 text-foreground ring-1 ring-primary"
                    : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                )}
              >
                <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <Icon className="size-4 text-primary" aria-hidden="true" />
                  {option.title}
                </span>
                <span className="text-xs leading-snug">
                  {option.description}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Full name</Label>
        <Input
          id="name"
          name="name"
          autoComplete="name"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Alex Doe"
        />
      </div>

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
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={PASSWORD_MIN_LENGTH}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder={PASSWORD_HINT}
        />
        <p className="text-xs text-muted-foreground">{PASSWORD_HINT}</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirm">Confirm password</Label>
        <Input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          placeholder="Repeat your password"
        />
      </div>

      <ImageInput
        id="signup-avatar"
        label="Profile image (optional)"
        description="Optional — paste an https:// image URL or skip and add one later."
        value={images}
        onChange={setImages}
        allowUpload={false}
        disabled={pending}
      />

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : null}
        {pending ? "Creating account…" : "Create account"}
      </Button>

      <AuthDivider />
      <GoogleAuthButton label="Sign up with Google" callbackPath="/dashboard" />
    </form>
  )
}
