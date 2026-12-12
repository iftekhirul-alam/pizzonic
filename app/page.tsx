import { ArrowRight, Clock, CreditCard, UtensilsCrossed } from "lucide-react"

import { ButtonLink } from "@/components/ui/button-link"
import { cn } from "@/lib/utils"

const highlights = [
  {
    icon: UtensilsCrossed,
    tone: "text-primary",
    title: "Hand-tossed dough",
    description: "Proved for 48 hours, stretched by hand and baked at 450°C.",
  },
  {
    icon: Clock,
    tone: "text-highlight",
    title: "30-minute delivery",
    description: "Straight from the oven to your door while it is still steaming.",
  },
  {
    icon: CreditCard,
    tone: "text-success",
    title: "Pay your way",
    description: "Card, wallet or cash on delivery — whatever is easiest for you.",
  },
]

export default function HomePage() {
  return (
    <>
      <section className="border-b bg-gradient-to-b from-primary/10 via-highlight/5 to-transparent">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-6 px-4 py-20 md:py-28">
          <span className="rounded-full border border-highlight/40 bg-highlight/15 px-3 py-1 text-xs font-medium text-foreground">
            Fresh out of the wood-fired oven
          </span>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance md:text-6xl">
            Real pizza, <span className="text-brand">delivered hot</span>
          </h1>
          <p className="max-w-xl leading-relaxed text-muted-foreground">
            Hand-stretched dough, slow-cooked tomato sauce and generous toppings.
            Build your order in a couple of taps and we&apos;ll take it from there.
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/menu" size="lg">
              Browse the menu
              <ArrowRight />
            </ButtonLink>
            <ButtonLink href="/sign-up" size="lg" variant="outline">
              Create an account
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-16 md:grid-cols-3">
        {highlights.map((highlight) => (
          <div key={highlight.title} className="rounded-lg border p-6">
            <highlight.icon
              className={cn("size-5", highlight.tone)}
              aria-hidden="true"
            />
            <h2 className="mt-4 font-medium">{highlight.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {highlight.description}
            </p>
          </div>
        ))}
      </section>
    </>
  )
}
