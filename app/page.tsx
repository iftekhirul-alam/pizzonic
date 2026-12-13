import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  Clock,
  Coffee,
  CreditCard,
  Flame,
  Leaf,
  Pizza as PizzaIcon,
  Sparkles,
  Store,
  Truck,
  Utensils,
  UtensilsCrossed,
} from "lucide-react"

import { FadeIn, Reveal } from "@/components/motion/reveal"
import { PizzaCard } from "@/components/pizza/pizza-card"
import { ButtonLink } from "@/components/ui/button-link"
import {
  formatPrice,
  getCategories,
  getPizzas,
  type ApiCategory,
  type ApiPizza,
} from "@/lib/api"
import { cn } from "@/lib/utils"

const highlights = [
  {
    icon: UtensilsCrossed,
    tone: "bg-primary/12 text-primary border-primary/25",
    title: "48-hour fermented dough",
    description:
      "Cold-proved for an airy, blistered cornicione and baked at 450°C in stone-hearth ovens.",
  },
  {
    icon: Clock,
    tone: "bg-highlight/15 text-highlight-foreground dark:text-highlight border-highlight/30",
    title: "30-minute hot delivery",
    description:
      "Insulated stone-warm boxes bring every pie straight to your door while the mozzarella is still bubbling.",
  },
  {
    icon: CreditCard,
    tone: "bg-success/12 text-success border-success/25",
    title: "Schedule & track live",
    description:
      "Order for today or schedule ahead up to 30 days, with real-time kitchen status updates.",
  },
]

const steps = [
  {
    step: "01",
    icon: PizzaIcon,
    title: "Pick your pie",
    description:
      "Filter by Classic, Gourmet, Vegetarian or Spicy across independent wood-fired kitchens.",
  },
  {
    step: "02",
    icon: Flame,
    title: "Baked to order",
    description:
      "The kitchen accepts your order, stretches fresh dough and fires it at 450°C.",
  },
  {
    step: "03",
    icon: Truck,
    title: "Delivered hot",
    description:
      "Follow every step from oven to doorstep directly from your order tracker.",
  },
]

const stats = [
  { value: "48h", label: "Cold fermentation" },
  { value: "450°C", label: "Wood-fired stone" },
  { value: "30m", label: "Average delivery" },
]

const categoryVisuals: Record<
  string,
  { icon: typeof PizzaIcon; tone: string }
> = {
  classic: {
    icon: PizzaIcon,
    tone: "bg-primary/12 text-primary border-primary/25",
  },
  vegetarian: {
    icon: Leaf,
    tone: "bg-success/12 text-success border-success/25",
  },
  "meat-lovers": {
    icon: Flame,
    tone: "bg-brand/12 text-brand border-brand/25",
  },
  gourmet: {
    icon: Sparkles,
    tone: "bg-highlight/15 text-highlight-foreground dark:text-highlight border-highlight/30",
  },
  "sides-appetizers": {
    icon: Utensils,
    tone: "bg-secondary text-foreground border-border",
  },
  "beverages-desserts": {
    icon: Coffee,
    tone: "bg-accent text-accent-foreground border-border",
  },
}

export default async function HomePage() {
  let categories: ApiCategory[] = []
  let featured: ApiPizza[] = []
  let premiumPicks = false

  try {
    const [loadedCategories, promoted] = await Promise.all([
      getCategories(),
      getPizzas({ featured: true, limit: 6 }),
    ])
    categories = loadedCategories.filter((item) => item.isActive)
    premiumPicks = promoted.data.length > 0

    if (promoted.data.length >= 6) {
      featured = promoted.data
    } else {
      const fallback = (await getPizzas({ limit: 6 })).data
      const seen = new Set(promoted.data.map((item) => item.id))
      featured = [
        ...promoted.data,
        ...fallback.filter((item) => !seen.has(item.id)),
      ].slice(0, 6)
    }
  } catch {
    // The menu page shows a full error state; the home page skips the
    // featured section when the API is offline.
  }

  const spotlight = featured[0]

  return (
    <>
      <section className="relative overflow-hidden border-b bg-oven-mesh">
        <div
          aria-hidden="true"
          className="animate-glow-pulse pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-highlight/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-glow-pulse pointer-events-none absolute -bottom-32 -left-24 size-96 rounded-full bg-primary/15 blur-3xl"
        />

        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-16 md:py-24 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="flex flex-col items-start">
            <FadeIn>
              <span className="inline-flex items-center gap-2 rounded-full border border-highlight/40 bg-card/85 px-3.5 py-1.5 text-xs font-semibold shadow-xs backdrop-blur-xs">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-brand" />
                </span>
                Fresh out of the 450°C wood-fired oven
              </span>
            </FadeIn>

            <FadeIn delay={90} className="mt-6">
              <h1 className="text-4xl font-extrabold tracking-tight text-balance sm:text-5xl md:text-6xl">
                Real artisan pizza,{" "}
                <span className="bg-gradient-to-r from-brand to-highlight bg-clip-text text-transparent">
                  delivered hot
                </span>
              </h1>
            </FadeIn>

            <FadeIn delay={170} className="mt-5">
              <p className="max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
                Hand-stretched 48-hour dough, slow-simmered San Marzano tomatoes
                and local wood-fired kitchens—ordered in seconds and tracked live
                to your door.
              </p>
            </FadeIn>

            <FadeIn delay={250} className="mt-8">
              <div className="flex flex-wrap gap-3">
                <ButtonLink
                  href="/menu"
                  size="lg"
                  className="group rounded-full px-6"
                >
                  Browse the menu
                  <ArrowRight className="transition-transform duration-200 group-hover:translate-x-1" />
                </ButtonLink>
                <ButtonLink
                  href="/sign-up"
                  size="lg"
                  variant="outline"
                  className="rounded-full bg-card/80 px-6 backdrop-blur-xs"
                >
                  Create an account
                </ButtonLink>
              </div>
            </FadeIn>

            <FadeIn delay={330} className="mt-10 w-full max-w-md">
              <dl className="grid w-full grid-cols-3 gap-6 border-t border-border/70 pt-6">
                {stats.map((stat) => (
                  <div key={stat.label}>
                    <dt className="text-2xl font-bold tracking-tight text-foreground">
                      {stat.value}
                    </dt>
                    <dd className="mt-0.5 text-xs text-muted-foreground">
                      {stat.label}
                    </dd>
                  </div>
                ))}
              </dl>
            </FadeIn>
          </div>

          <FadeIn delay={180} className="relative mx-auto w-full max-w-md lg:max-w-none">
            {spotlight ? (
              <Link
                href={`/menu/${spotlight.slug}`}
                className="card-interactive group relative block overflow-hidden rounded-3xl border bg-card p-3 shadow-xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
                  {spotlight.imageUrl ? (
                    <Image
                      src={spotlight.imageUrl}
                      alt={`${spotlight.name} pizza`}
                      fill
                      priority
                      sizes="(min-width: 1024px) 40vw, 90vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground">
                      <PizzaIcon className="size-16" aria-hidden="true" />
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
                  />

                  <span className="animate-float-slow absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-background/95 px-3 py-1 text-xs font-semibold shadow-md backdrop-blur-xs">
                    <Sparkles className="size-3.5 text-highlight" aria-hidden="true" />
                    {premiumPicks ? "Chef's Premium Pick" : "Today's Spotlight"}
                  </span>

                  <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-3 text-white">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-white/80 uppercase">
                        {spotlight.category?.name ?? "Wood-fired"}
                      </p>
                      <p className="truncate font-display text-xl font-bold">
                        {spotlight.name}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-brand px-3 py-1 text-sm font-bold text-white shadow-sm">
                      {formatPrice(spotlight.price)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between px-2 pt-3 pb-1 text-xs text-muted-foreground">
                  <span className="truncate">
                    {spotlight.vendor?.restaurantName ?? "Pizzonic Kitchen"}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-primary">
                    View details
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ) : (
              <div className="animate-float-slow rounded-3xl border bg-card p-8 shadow-xl">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                  <Flame className="size-6" aria-hidden="true" />
                </div>
                <h2 className="mt-5 text-xl font-bold">
                  Wood-fired craft, delivered
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Explore fresh Neapolitan classics, gourmet creations and spicy
                  favourites from local kitchens.
                </p>
                <div className="mt-6">
                  <ButtonLink href="/menu" className="rounded-full">
                    Explore menu
                    <ArrowRight />
                  </ButtonLink>
                </div>
              </div>
            )}
          </FadeIn>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16 md:py-20">
        <div className="grid gap-6 md:grid-cols-3">
          {highlights.map((highlight, index) => (
            <Reveal key={highlight.title} delay={index * 90}>
              <div className="card-interactive h-full rounded-2xl border bg-card p-6 shadow-xs">
                <div
                  className={cn(
                    "inline-flex size-11 items-center justify-center rounded-xl border",
                    highlight.tone
                  )}
                >
                  <highlight.icon className="size-5" aria-hidden="true" />
                </div>
                <h2 className="mt-5 text-lg font-semibold">{highlight.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {highlight.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {featured.length > 0 ? (
        <section className="mx-auto w-full max-w-6xl px-4 pb-20">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-semibold tracking-wider text-primary uppercase">
                  {premiumPicks ? "Featured partners" : "Popular right now"}
                </span>
                <h2 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">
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
              <ButtonLink
                href="/menu"
                variant="outline"
                size="sm"
                className="rounded-full px-4"
              >
                See the full menu
                <ArrowRight />
              </ButtonLink>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((pizza, index) => (
              <Reveal key={pizza.id} delay={index * 100}>
                <PizzaCard pizza={pizza} />
              </Reveal>
            ))}
          </div>
        </section>
      ) : null}

      {categories.length > 0 ? (
        <section className="border-t bg-card/40 py-16 md:py-20">
          <div className="mx-auto w-full max-w-6xl px-4">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-semibold tracking-wider text-primary uppercase">
                    Explore by category
                  </span>
                  <h2 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">
                    Pizza categories for every craving
                  </h2>
                  <p className="mt-1 text-muted-foreground">
                    Jump straight to classics, meat lovers, gourmet creations or
                    sides and drinks.
                  </p>
                </div>
                <ButtonLink
                  href="/menu"
                  variant="outline"
                  size="sm"
                  className="rounded-full px-4"
                >
                  View all items
                  <ArrowRight />
                </ButtonLink>
              </div>
            </Reveal>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category, index) => {
                const visual = categoryVisuals[category.slug] ?? {
                  icon: PizzaIcon,
                  tone: "bg-primary/12 text-primary border-primary/25",
                }
                const Icon = visual.icon

                return (
                  <Reveal key={category.id} delay={index * 70}>
                    <Link
                      href={`/menu?category=${encodeURIComponent(category.slug)}`}
                      className="card-interactive group flex h-full flex-col justify-between rounded-2xl border bg-card p-6 shadow-xs"
                    >
                      <div>
                        <div
                          className={cn(
                            "inline-flex size-11 items-center justify-center rounded-xl border",
                            visual.tone
                          )}
                        >
                          <Icon className="size-5" aria-hidden="true" />
                        </div>
                        <h3 className="mt-4 text-lg font-semibold tracking-tight transition-colors group-hover:text-primary">
                          {category.name}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                          {category.description ||
                            "Explore fresh wood-fired picks in this category."}
                        </p>
                      </div>

                      <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                        Explore category
                        <ArrowRight
                          className="size-3.5 transition-transform duration-200 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </span>
                    </Link>
                  </Reveal>
                )
              })}
            </div>
          </div>
        </section>
      ) : null}

      <section className="border-y bg-card/50 py-16 md:py-20">
        <div className="mx-auto w-full max-w-6xl px-4">
          <Reveal>
            <div className="max-w-xl">
              <span className="text-xs font-semibold tracking-wider text-primary uppercase">
                How it works
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight md:text-3xl">
                From dough ball to doorstep in three steps
              </h2>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((item, index) => (
              <Reveal key={item.step} delay={index * 100}>
                <div className="relative h-full rounded-2xl border bg-card p-6 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <item.icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs font-semibold text-muted-foreground">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16 md:py-20">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-foreground px-6 py-12 text-background shadow-xl md:px-12 md:py-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-20 size-72 rounded-full bg-brand/35 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-highlight/25 blur-3xl"
            />

            <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
              <div className="max-w-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white">
                  <Store className="size-3.5 text-highlight" aria-hidden="true" />
                  Hungry or own a pizzeria?
                </span>
                <h2 className="mt-4 text-2xl font-bold tracking-tight md:text-4xl">
                  Ready for a slice—or ready to sell your own?
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-background/75 md:text-base">
                  Order from wood-fired kitchens across the city, or apply as a
                  vendor from your dashboard to launch your restaurant menu.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <ButtonLink
                  href="/menu"
                  size="lg"
                  variant="secondary"
                  className="rounded-full px-6"
                >
                  Browse the menu
                  <ArrowRight />
                </ButtonLink>
                <ButtonLink
                  href="/dashboard#become-vendor"
                  size="lg"
                  variant="outline"
                  className="rounded-full border-background/30 bg-transparent px-6 text-background hover:bg-background/10 hover:text-background"
                >
                  Apply as a vendor
                </ButtonLink>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  )
}
