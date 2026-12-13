import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import {
  ArrowLeft,
  Clock3,
  Flame,
  Leaf,
  MapPin,
  ShieldCheck,
  Sparkles,
  Store,
  XCircle,
} from "lucide-react"

import { OrderForm } from "@/components/orders/order-form"
import { PizzaGallery } from "@/components/pizza/pizza-gallery"
import { ButtonLink } from "@/components/ui/button-link"
import {
  ACTIVE_ORDER_STATUSES,
  ApiError,
  formatPrice,
  getPizza,
  type ApiPizza,
} from "@/lib/api"
import { getOrders } from "@/lib/server-api"
import { getServerSession } from "@/lib/server-session"

export const metadata: Metadata = { title: "Pizza details" }

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? ""
}

export default async function PizzaDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ checkout?: string | string[] }>
}) {
  const { slug } = await params
  const query = await searchParams
  const checkoutCancelled = first(query.checkout) === "cancelled"
  const signInHref = `/sign-in?next=${encodeURIComponent(`/menu/${slug}`)}`

  // The brief gates View Details behind sign-in, even though browsing the menu
  // itself is public.
  const user = await getServerSession()
  if (!user) {
    redirect(signInHref)
  }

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
          Could not load this menu item. Is pizzonic-server running on port 8000?
        </p>
        <div className="mt-6">
          <ButtonLink href="/menu" variant="outline">
            Back to the menu
          </ButtonLink>
        </div>
      </div>
    )
  }

  const gallery =
    pizza.images.length > 0
      ? pizza.images
      : pizza.imageUrl
        ? [pizza.imageUrl]
        : []

  const isOwnItem = user.role === "vendor" && pizza.vendorId === user.id
  const canOrder =
    user.role !== "admin" &&
    !isOwnItem &&
    pizza.status === "approved" &&
    pizza.isAvailable

  let activeDeliveryDates: string[] = []
  if (canOrder) {
    try {
      const orders = await getOrders()
      activeDeliveryDates = Array.from(
        new Set(
          orders
            .filter(
              (order) =>
                order.userId === user.id &&
                ACTIVE_ORDER_STATUSES.includes(order.status) &&
                order.items.some((item) => item.pizzaId === pizza.id)
            )
            .map((order) => String(order.deliveryDate).slice(0, 10))
        )
      )
    } catch {
      // Server-side POST /api/orders still enforces duplicate prevention.
    }
  }

  return (
    <div className="animate-fade-in">
      <div className="mx-auto w-full max-w-5xl px-4 py-10 md:py-14">
        <Link
          href="/menu"
          className="inline-flex items-center gap-2 rounded-full border bg-card px-3.5 py-1.5 text-sm font-medium text-muted-foreground shadow-xs transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to the menu
        </Link>

        <div className="mt-8 grid items-start gap-10 md:grid-cols-2">
          <div className="animate-fade-up md:sticky md:top-24">
            <PizzaGallery images={gallery} name={pizza.name} />
          </div>

          <div className="animate-fade-up animate-delay-1">
            <div className="flex flex-wrap items-center gap-2">
              {pizza.category ? (
                <span className="rounded-full border bg-card px-3 py-0.5 text-xs font-semibold tracking-wide text-primary uppercase">
                  {pizza.category.name}
                </span>
              ) : null}
              {pizza.isVegetarian ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success">
                  <Leaf className="size-3" aria-hidden="true" />
                  Vegetarian
                </span>
              ) : null}
              {pizza.isSpicy ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-brand/30 bg-brand/10 px-2.5 py-0.5 text-xs font-medium text-brand">
                  <Flame className="size-3" aria-hidden="true" />
                  Spicy
                </span>
              ) : null}
              {pizza.isPremium ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-highlight px-2.5 py-0.5 text-xs font-semibold text-highlight-foreground">
                  <Sparkles className="size-3" aria-hidden="true" />
                  Premium
                </span>
              ) : null}
            </div>

            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
              <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                {pizza.name}
              </h1>
              <span className="text-2xl font-bold text-brand">
                {formatPrice(pizza.price)}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {pizza.location ? (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  {pizza.location}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1">
                <Store className="size-3.5" aria-hidden="true" />
                {pizza.vendor
                  ? pizza.vendor.restaurantName
                  : "Pizzonic kitchen"}
              </span>
            </div>

            <p className="mt-4 leading-relaxed text-muted-foreground">
              {pizza.description || "A simple, honest wood-fired pizza."}
            </p>

            {pizza.ingredients.length > 0 ? (
              <div className="mt-6">
                <h2 className="text-sm font-semibold">Ingredients</h2>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {pizza.ingredients.map((ingredient) => (
                    <span
                      key={ingredient}
                      className="rounded-full border bg-card px-3 py-1 text-xs font-medium shadow-2xs"
                    >
                      {ingredient}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {pizza.status !== "approved" ? (
              <div className="mt-8 rounded-2xl border border-dashed bg-card/60 p-6">
                <p className="flex items-center gap-2 font-medium">
                  {pizza.status === "pending" ? (
                    <>
                      <Clock3 className="size-4" aria-hidden="true" />
                      Awaiting admin review
                    </>
                  ) : (
                    <>
                      <XCircle className="size-4 text-destructive" aria-hidden="true" />
                      Not approved
                    </>
                  )}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  This item is not on the public menu, so customers cannot order
                  it yet.
                  {pizza.rejectionReason
                    ? ` Admin note: ${pizza.rejectionReason}`
                    : ""}
                </p>
              </div>
            ) : !pizza.isAvailable ? (
              <div className="mt-8 rounded-2xl border border-dashed bg-card/60 p-6">
                <p className="font-medium">Currently unavailable</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  This item is off the menu right now. Browse the rest of the
                  menu while you wait.
                </p>
                <div className="mt-4">
                  <ButtonLink
                    href="/menu"
                    variant="outline"
                    size="sm"
                    className="rounded-full px-4"
                  >
                    See other pizzas
                  </ButtonLink>
                </div>
              </div>
            ) : canOrder ? (
              <div className="mt-8 rounded-2xl border bg-card p-6 shadow-sm">
                <h2 className="text-lg font-semibold">Order this pizza</h2>
                <div className="mt-4">
                  <OrderForm
                    pizza={pizza}
                    cancelled={checkoutCancelled}
                    activeDeliveryDates={activeDeliveryDates}
                  />
                </div>
              </div>
            ) : user.role === "admin" ? (
              <div className="mt-8 rounded-2xl border bg-card p-6 shadow-sm">
                <p className="flex items-center gap-2 font-medium">
                  <ShieldCheck className="size-4" aria-hidden="true" />
                  Admins cannot place customer orders
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Switch to a customer account to check out.
                </p>
              </div>
            ) : (
              <div className="mt-8 rounded-2xl border bg-card p-6 shadow-sm">
                <p className="font-medium">This is your own menu item</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  You cannot order from your own restaurant. Browse other
                  kitchens to place an order.
                </p>
                <div className="mt-4">
                  <ButtonLink href="/menu" variant="outline" size="sm">
                    Browse the menu
                  </ButtonLink>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
