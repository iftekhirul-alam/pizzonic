import type { Metadata } from "next"

import { DemoAuthActions } from "@/components/auth/demo-auth-actions"
import { ButtonLink } from "@/components/ui/button-link"

export const metadata: Metadata = { title: "Sign Up" }

export default function SignUpPage() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-16 md:py-24">
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
        Create your account
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Account creation is not wired up yet. Use a demo account below to see how
        the signed-in navbar behaves.
      </p>

      <div className="mt-8">
        <DemoAuthActions />
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        Already have an account?{" "}
        <ButtonLink href="/sign-in" variant="link" className="h-auto p-0">
          Sign in
        </ButtonLink>
      </p>
    </div>
  )
}
