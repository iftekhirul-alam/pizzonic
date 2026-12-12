import { ArrowRight, Clock, CreditCard, UtensilsCrossed } from "lucide-react"

import { PizzaCard } from "@/components/pizza/pizza-card"
import { ButtonLink } from "@/components/ui/button-link"
import { getPizzas, type ApiPizza } from "@/lib/api"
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

export default async function HomePage() {
  let featured: ApiPizza[] = []
  let premiumPicks = false

  try {
    const promoted = await getPizzas({ featured: true, limit: 3 })
    premiumPicks = promoted.data.length > 0
    featured = premiumPicks
      ? promoted.data
      : (await getPizzas({ limit: 3 })).data
  } catch {
    // The menu page shows a full error state; the home page just skips the
    // featured section when the API is offline.
  }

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

      {featured.length > 0 ? (
        <section className="mx-auto w-full max-w-6xl px-4 pb-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                {premiumPicks
                  ? "Featured from Premium kitchens"
                  : "Straight from the oven"}
              </h2>
              <p className="mt-1 text-muted-foreground">
                {premiumPicks
                  ? "Promoted spots from restaurants on the Premium plan."
                  : "A few favourites from today's menu."}
              </p>
            </div>
            <ButtonLink href="/menu" variant="outline" size="sm">
              See the full menu
              <ArrowRight />
            </ButtonLink>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((pizza) => (
              <PizzaCard key={pizza.id} pizza={pizza} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="mx-auto w-full max-w-6xl px-4 pb-20">
        <div className="rounded-2xl bg-foreground px-6 py-10 text-center text-background md:px-12">
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Hungry yet?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-background/70">
            Browse every pizza, filter by what you fancy and have it delivered
            while it is still hot.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/menu" variant="secondary">
              Browse the menu
            </ButtonLink>
            <ButtonLink
              href="/sign-up"
              variant="outline"
              className="border-background/30 bg-transparent text-background hover:bg-background/10 hover:text-background"
            >
              Create an account
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  )
}
