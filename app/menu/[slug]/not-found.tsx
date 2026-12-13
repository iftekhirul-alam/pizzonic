import type { Metadata } from "next"
import { UtensilsCrossed } from "lucide-react"

import { StatusPageCard } from "@/components/feedback/status-page"
import { ButtonLink } from "@/components/ui/button-link"

export const metadata: Metadata = {
  title: "Menu Item Not Found",
}

export default function MenuItemNotFound() {
  return (
    <StatusPageCard
      badge="404 · Menu item missing"
      title="This pizza isn't on the menu"
      description="This item may have been removed, is no longer available, or the item ID is invalid."
      icon={<UtensilsCrossed className="size-7" aria-hidden="true" />}
    >
      <ButtonLink href="/menu" size="lg" className="rounded-full px-6">
        Browse Pizza Menu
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
