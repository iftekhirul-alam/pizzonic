"use client"

import * as React from "react"
import Link from "next/link"
import { AlertTriangle, RotateCcw } from "lucide-react"

import "./globals.css"

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  React.useEffect(() => {
    console.error("[Pizzonic global error]", error)
  }, [error])

  return (
    <html lang="en">
      <head>
        <title>Something went wrong | PizzaHub</title>
      </head>
      <body className="bg-oven-mesh flex min-h-svh items-center justify-center px-4 py-16 font-sans antialiased">
        <div className="w-full max-w-lg rounded-2xl border bg-card p-8 text-center shadow-md sm:p-10">
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <AlertTriangle className="size-7" aria-hidden="true" />
          </div>
          <span className="inline-block rounded-full border border-primary/25 bg-primary/8 px-3 py-0.5 text-xs font-semibold tracking-wider text-primary uppercase">
            Application error
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight">
            Something went wrong
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            We couldn&apos;t finish loading PizzaHub cleanly. Reload this page or
            return to the home page.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => retry()}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Try again
            </button>
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center rounded-full border bg-background px-6 text-sm font-medium shadow-xs transition-colors hover:bg-muted"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </body>
    </html>
  )
}
