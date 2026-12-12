import type { Metadata } from "next"

import { SignInForm } from "@/components/auth/sign-in-form"
import { ButtonLink } from "@/components/ui/button-link"

export const metadata: Metadata = { title: "Sign In" }

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const params = await searchParams
  const next = first(params.next)

  return (
    <div className="mx-auto w-full max-w-md px-4 py-16 md:py-24">
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
        Sign in to Pizzonic
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Welcome back. Sign in to order, track deliveries and manage your account.
      </p>

      <div className="mt-8 rounded-xl border bg-card p-6 shadow-sm">
        <SignInForm next={next} />
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        New here?{" "}
        <ButtonLink href="/sign-up" variant="link" className="h-auto p-0">
          Create an account
        </ButtonLink>
      </p>
    </div>
  )
}
