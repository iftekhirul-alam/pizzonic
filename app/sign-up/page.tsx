import type { Metadata } from "next"

import { SignUpForm } from "@/components/auth/sign-up-form"
import { ButtonLink } from "@/components/ui/button-link"

export const metadata: Metadata = { title: "Sign Up" }

export default function SignUpPage() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-16 md:py-24">
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
        Create your account
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Save your details, reorder favourites and follow every delivery from the
        oven to your door.
      </p>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Own a restaurant? Create a customer account first, then apply to become
        a vendor from your dashboard — an admin reviews every application.
      </p>

      <div className="mt-8 rounded-xl border bg-card p-6 shadow-sm">
        <SignUpForm />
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
