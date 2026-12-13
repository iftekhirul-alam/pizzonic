import type { Metadata } from "next"

import { SignUpForm } from "@/components/auth/sign-up-form"
import { ButtonLink } from "@/components/ui/button-link"

export const metadata: Metadata = { title: "Sign Up" }

export default function SignUpPage() {
  return (
    <div className="bg-oven-mesh px-4 py-16 md:py-24">
      <div className="animate-fade-up mx-auto w-full max-w-md">
        <span className="text-xs font-semibold tracking-wider text-primary uppercase">
          Join Pizzonic
        </span>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight">
          Create your account
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Save your details, reorder favourites and follow every delivery from
          the oven to your door.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Choose Customer to order fresh pizzas, or Vendor (Restaurant Owner) to
          list your menu and manage orders.
        </p>

        <div className="mt-7 rounded-2xl border bg-card p-6 shadow-md sm:p-7">
          <SignUpForm />
        </div>

        <p className="mt-7 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <ButtonLink href="/sign-in" variant="link" className="h-auto p-0">
            Sign in
          </ButtonLink>
        </p>
      </div>
    </div>
  )
}
