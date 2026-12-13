import type { Metadata } from "next"
import { Pizza } from "lucide-react"

import { StatusPageCard } from "@/components/feedback/status-page"
import { ButtonLink } from "@/components/ui/button-link"

export const metadata: Metadata = {
  title: "404 — Page Not Found",
}

export default function NotFound() {
  return (
    <StatusPageCard
      badge="404 · Not found"
      title="We couldn't find that slice"
      description="The page you're looking for may have moved, been removed from the menu, or the address might be mistyped."
      icon={<Pizza className="size-7" aria-hidden="true" />}
    >
      <ButtonLink href="/menu" size="lg" className="rounded-full px-6">
        Explore Pizza Menu
      </ButtonLink>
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
