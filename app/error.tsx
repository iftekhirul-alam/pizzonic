"use client"

import * as React from "react"
import { AlertTriangle, RotateCcw } from "lucide-react"

import { StatusPageCard } from "@/components/feedback/status-page"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"

function extractDigest(error: unknown): string | null {
  if (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string"
  ) {
    return (error as { digest: string }).digest
  }
  return null
}

export default function AppError({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  React.useEffect(() => {
    console.error("[Pizzonic error boundary]", error)
  }, [error])

  const digest = extractDigest(error)

  return (
    <StatusPageCard
      badge="Unexpected error"
      title="Something went wrong in the kitchen"
      description={
        digest
          ? `We hit an unexpected issue while loading this page (reference: ${digest}). Please try again.`
          : "We hit an unexpected issue while loading this page. Please try again or head back home."
      }
      icon={<AlertTriangle className="size-7" aria-hidden="true" />}
    >
      <Button
        type="button"
        size="lg"
        className="rounded-full px-6"
        onClick={() => retry()}
      >
        <RotateCcw className="size-4" aria-hidden="true" />
        Try again
      </Button>
      <ButtonLink
        href="/"
        variant="outline"
        size="lg"
        className="rounded-full px-6"
      >
        Back to Home
      </ButtonLink>
    </StatusPageCard>
  )
}
