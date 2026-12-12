import Image from "next/image"
import Link from "next/link"
import { Flame, Leaf, Pizza as PizzaIcon, Sparkles } from "lucide-react"

import { formatPrice, type ApiPizza } from "@/lib/api"
import { cn } from "@/lib/utils"

export function PizzaCard({ pizza }: { pizza: ApiPizza }) {
  return (
    <Link
      href={`/menu/${pizza.slug}`}
      className="group block overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md"
      aria-label={`View ${pizza.name}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {pizza.imageUrl ? (
          <Image
            src={pizza.imageUrl}
            alt={`${pizza.name} pizza`}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <PizzaIcon className="size-10" aria-hidden="true" />
          </div>
        )}

        {!pizza.isAvailable ? (
          <span className="absolute top-3 left-3 rounded-full bg-foreground/85 px-2.5 py-1 text-xs font-medium text-background">
            Sold out
          </span>
        ) : null}

        {pizza.isPremium ? (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-highlight px-2.5 py-1 text-xs font-semibold text-highlight-foreground shadow-sm">
            <Sparkles className="size-3" aria-hidden="true" />
            Premium
          </span>
        ) : null}
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {pizza.category ? (
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {pizza.category.name}
              </p>
            ) : null}
            {pizza.vendor ? (
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {pizza.vendor.restaurantName}
              </p>
            ) : null}
            <h3 className="mt-1 truncate font-medium">{pizza.name}</h3>
          </div>
          <span className="shrink-0 font-semibold text-brand">
            {formatPrice(pizza.price)}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-relaxed text-muted-foreground">
          {pizza.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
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
                ? "border-border bg-muted text-muted-foreground"
                : "border-destructive/30 bg-destructive/10 text-destructive"
            )}
          >
            {pizza.isAvailable ? "Available" : "Unavailable"}
          </span>
        </div>
      </div>
    </Link>
  )
}
