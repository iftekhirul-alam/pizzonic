import type { Metadata } from "next"

import { DemoAuthActions } from "@/components/auth/demo-auth-actions"
import { ButtonLink } from "@/components/ui/button-link"

export const metadata: Metadata = { title: "Sign In" }

export default function SignInPage() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-16 md:py-24">
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
        Sign in to Pizzonic
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Real authentication arrives together with the server. For now, pick a
        demo account to watch the navbar update instantly.
      </p>

      <div className="mt-8">
        <DemoAuthActions />
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        New here?{" "}
        <ButtonLink
          href="/sign-up"
          variant="link"
          className="h-auto p-0"
        >
          Create an account
        </ButtonLink>
      </p>
    </div>
  )
}
