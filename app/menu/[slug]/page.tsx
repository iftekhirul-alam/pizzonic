import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  Flame,
  Leaf,
  Pizza as PizzaIcon,
  Sparkles,
} from "lucide-react"

import { OrderForm } from "@/components/orders/order-form"
import { ButtonLink } from "@/components/ui/button-link"
import {
  ApiError,
  formatPrice,
  getPizza,
  type ApiPizza,
} from "@/lib/api"
import { getServerSession } from "@/lib/server-session"

export const metadata: Metadata = { title: "Pizza details" }

export default async function PizzaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  let pizza: ApiPizza
  try {
    pizza = await getPizza(slug)
  } catch (caught) {
    if (caught instanceof ApiError && caught.status === 404) {
      notFound()
    }

    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16">
        <h1 className="text-2xl font-semibold">The kitchen is offline</h1>
        <p className="mt-2 text-muted-foreground">
          Could not load this pizza. Is pizzonic-server running on port 8000?
        </p>
        <div className="mt-6">
          <ButtonLink href="/menu" variant="outline">
            Back to the menu
          </ButtonLink>
        </div>
      </div>
    )
  }

  const user = await getServerSession()
  const signInHref = `/sign-in?next=${encodeURIComponent(`/menu/${pizza.slug}`)}`

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 md:py-16">
      <Link
        href="/menu"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to the menu
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border bg-muted">
          {pizza.imageUrl ? (
            <Image
              src={pizza.imageUrl}
              alt={`${pizza.name} pizza`}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              <PizzaIcon className="size-16" aria-hidden="true" />
            </div>
          )}

          {pizza.isPremium ? (
            <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-highlight px-2.5 py-1 text-xs font-semibold text-highlight-foreground shadow-sm">
              <Sparkles className="size-3" aria-hidden="true" />
              Premium
            </span>
          ) : null}

          {!pizza.isAvailable ? (
            <span className="absolute top-3 left-3 rounded-full bg-foreground/85 px-2.5 py-1 text-xs font-medium text-background">
              Sold out
            </span>
          ) : null}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            {pizza.category ? (
              <span className="rounded-full border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                {pizza.category.name}
              </span>
            ) : null}
            {pizza.isVegetarian ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                <Leaf className="size-3" aria-hidden="true" />
                Vegetarian
              </span>
            ) : null}
            {pizza.isSpicy ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-brand/30 bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand">
                <Flame className="size-3" aria-hidden="true" />
                Spicy
              </span>
            ) : null}
          </div>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
            {pizza.name}
          </h1>
          {pizza.vendor ? (
            <p className="mt-1 text-sm text-muted-foreground">
              from {pizza.vendor.restaurantName}
            </p>
          ) : (
            <p className="mt-1 text-sm text-muted-foreground">
              from the Pizzonic kitchen
            </p>
          )}

          <p className="mt-4 leading-relaxed text-muted-foreground">
            {pizza.description || "A simple, honest pizza."}
          </p>

          {pizza.ingredients.length > 0 ? (
            <div className="mt-5">
              <h2 className="text-sm font-medium">Ingredients</h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {pizza.ingredients.map((ingredient) => (
                  <span
                    key={ingredient}
                    className="rounded-full border bg-card px-2.5 py-0.5 text-xs"
                  >
                    {ingredient}
                  </span>
                ))}
              </div>
            </div>
          ) : null}

          <p className="mt-6 text-2xl font-semibold text-brand">
            {formatPrice(pizza.price)}
          </p>

          {pizza.isAvailable ? (
            <div className="mt-8 rounded-xl border bg-card p-5 shadow-sm">
              <h2 className="font-medium">Order this pizza</h2>
              {user ? (
                <div className="mt-4">
                  <OrderForm pizza={pizza} />
                </div>
              ) : (
                <>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Sign in to choose a delivery date and place your order.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <ButtonLink href={signInHref}>Sign in to order</ButtonLink>
                    <ButtonLink href="/sign-up" variant="outline">
                      Create an account
                    </ButtonLink>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="mt-8 rounded-xl border border-dashed p-5">
              <p className="font-medium">Currently unavailable</p>
              <p className="mt-1 text-sm text-muted-foreground">
                This pizza is off the menu right now. Browse the rest of the
                menu while you wait.
              </p>
              <div className="mt-4">
                <ButtonLink href="/menu" variant="outline" size="sm">
                  See other pizzas
                </ButtonLink>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
