import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  Flame,
  Leaf,
  MapPin,
  Pizza as PizzaIcon,
  Sparkles,
} from "lucide-react"

import { formatPrice, type ApiPizza } from "@/lib/api"
import { cn } from "@/lib/utils"

export function PizzaCard({ pizza }: { pizza: ApiPizza }) {
  return (
    <Link
      href={`/menu/${pizza.slug}`}
      className="card-interactive group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-xs"
      aria-label={`View ${pizza.name}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {pizza.imageUrl ? (
          <>
            <Image
              src={pizza.imageUrl}
              alt={`${pizza.name} pizza`}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-90"
            />
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <PizzaIcon className="size-10" aria-hidden="true" />
          </div>
        )}

        {!pizza.isAvailable ? (
          <span className="absolute top-3 left-3 rounded-full bg-foreground/90 px-2.5 py-1 text-xs font-medium text-background backdrop-blur-xs">
            Sold out
          </span>
        ) : null}

        {pizza.isPremium ? (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-highlight px-2.5 py-1 text-xs font-semibold text-highlight-foreground shadow-sm">
            <Sparkles className="size-3" aria-hidden="true" />
            Premium
          </span>
        ) : null}

        <span className="absolute right-3 bottom-3 rounded-full bg-background/95 px-3 py-1 text-sm font-bold text-brand shadow-sm backdrop-blur-xs">
          {formatPrice(pizza.price)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {pizza.category ? (
              <span className="font-semibold tracking-wide text-primary uppercase">
                {pizza.category.name}
              </span>
            ) : null}
            {pizza.category && pizza.vendor ? (
              <span className="text-muted-foreground">·</span>
            ) : null}
            {pizza.vendor ? (
              <span className="truncate text-muted-foreground">
                {pizza.vendor.restaurantName}
              </span>
            ) : null}
          </div>

          <h3 className="mt-1.5 truncate text-lg font-semibold tracking-tight transition-colors group-hover:text-primary">
            {pizza.name}
          </h3>

          {pizza.location ? (
            <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="size-3" aria-hidden="true" />
              {pizza.location}
            </p>
          ) : null}
        </div>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-relaxed text-muted-foreground">
          {pizza.description || "Hand-stretched wood-fired pizza."}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <div className="flex flex-wrap gap-1.5">
            {pizza.isVegetarian ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                <Leaf className="size-3" aria-hidden="true" />
                Veg
              </span>
            ) : null}
            {pizza.isSpicy ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-brand/30 bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand">
                <Flame className="size-3" aria-hidden="true" />
                Spicy
              </span>
            ) : null}
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
                pizza.isAvailable
                  ? "border-border bg-muted/70 text-muted-foreground"
                  : "border-destructive/30 bg-destructive/10 text-destructive"
              )}
            >
              {pizza.isAvailable ? "Fresh" : "Unavailable"}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary opacity-80 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100">
            View details
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  )
}
