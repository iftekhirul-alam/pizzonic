import type { Metadata } from "next"
import { ReceiptText } from "lucide-react"

import { StatusPageCard } from "@/components/feedback/status-page"
import { ButtonLink } from "@/components/ui/button-link"

export const metadata: Metadata = {
  title: "Order Not Found",
}

export default function OrderNotFound() {
  return (
    <StatusPageCard
      badge="404 · Order missing"
      title="Order not found"
      description="We couldn't find that order record, or your account does not have permission to view it."
      icon={<ReceiptText className="size-7" aria-hidden="true" />}
    >
      <ButtonLink href="/orders" size="lg" className="rounded-full px-6">
        My Orders
      </ButtonLink>
      <ButtonLink
        href="/menu"
        variant="outline"
        size="lg"
        className="rounded-full px-6"
      >
        Explore Pizza Menu
      </ButtonLink>
    </StatusPageCard>
  )
}
