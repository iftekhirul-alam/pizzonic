import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpDown, MapPin, Search, SlidersHorizontal } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { PizzaCard } from "@/components/pizza/pizza-card"
import { Button, buttonVariants } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Input } from "@/components/ui/input"
import {
  ApiError,
  getCategories,
  getPizzaLocations,
  getPizzas,
  type ApiCategory,
  type ApiPizza,
  type PaginationMeta,
  type PizzaSort,
} from "@/lib/api"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "Browse Menu",
  description:
    "Every Pizzonic pizza, filtered by category and searchable by name.",
}

type MenuSearchParams = {
  q?: string | string[]
  category?: string | string[]
  location?: string | string[]
  sort?: string | string[]
  page?: string | string[]
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function menuHref({
  q,
  category,
  location,
  sort,
  page,
}: {
  q?: string
  category?: string
  location?: string
  sort?: PizzaSort
  page?: number
}) {
  const params = new URLSearchParams()
  if (q) params.set("q", q)
  if (category) params.set("category", category)
  if (location) params.set("location", location)
  if (sort && sort !== "name") params.set("sort", sort)
  if (page && page > 1) params.set("page", String(page))

  const query = params.toString()
  return query ? `/menu?${query}` : "/menu"
}

export default async function MenuPage({
  searchParams,
}: {
  searchParams: Promise<MenuSearchParams>
}) {
  const params = await searchParams
  const q = first(params.q)?.trim() ?? ""
  const category = first(params.category) ?? ""
  const location = first(params.location) ?? ""
  const rawSort = first(params.sort)
  const sort: PizzaSort =
    rawSort === "price_asc" || rawSort === "price_desc" ? rawSort : "name"
  const parsedPage = Number(first(params.page))
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1

  let categories: ApiCategory[] = []
  let locations: string[] = []
  let pizzas: ApiPizza[] = []
  let meta: PaginationMeta | null = null
  let error: string | null = null

  try {
    const [categoriesResult, locationsResult, pizzasResult] = await Promise.all([
      getCategories(),
      getPizzaLocations(),
      getPizzas({
        search: q || undefined,
        category: category || undefined,
        location: location || undefined,
        sort,
        page,
        limit: 9,
      }),
    ])

    categories = categoriesResult.filter((item) => item.isActive)
    locations = locationsResult
    pizzas = pizzasResult.data
    meta = pizzasResult.meta
  } catch (caught) {
    error =
      caught instanceof ApiError
        ? caught.message
        : "Could not reach the Pizzonic API."
  }

  const activeCategory = categories.find((item) => item.slug === category)

  return (
    <div className="animate-fade-in">
      <section className="border-b bg-oven-mesh">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-12 md:flex-row md:items-end md:justify-between md:py-14">
          <div className="animate-fade-up">
            <span className="text-xs font-semibold tracking-wider text-primary uppercase">
              Wood-fired selection
            </span>
            <h1 className="mt-1.5 text-3xl font-bold tracking-tight md:text-4xl">
              Browse the menu
            </h1>
            <p className="mt-2 max-w-xl text-muted-foreground">
              {error
                ? "The kitchen is not answering right now."
                : `${meta?.total ?? 0} pizza${meta?.total === 1 ? "" : "s"}${activeCategory ? ` in ${activeCategory.name}` : ""}${location ? ` in ${location}` : ""}${q ? ` matching “${q}”` : ""}.`}
            </p>
          </div>

          <form
            action="/menu"
            className="animate-fade-up animate-delay-1 flex w-full max-w-sm items-center gap-2 rounded-full border bg-card p-1.5 shadow-xs"
            role="search"
          >
            {category ? (
              <input type="hidden" name="category" value={category} />
            ) : null}
            {location ? (
              <input type="hidden" name="location" value={location} />
            ) : null}
            {sort !== "name" ? (
              <input type="hidden" name="sort" value={sort} />
            ) : null}
            <Input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search margherita, spicy…"
              aria-label="Search pizzas"
              className="border-0 bg-transparent shadow-none focus-visible:ring-0"
            />
            <Button type="submit" size="sm" className="rounded-full px-4">
              <Search />
              Search
            </Button>
          </form>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-4 py-10 md:py-12">
        {error ? (
          <div
            role="alert"
            className="rounded-2xl border border-destructive/30 bg-destructive/10 p-6 text-sm leading-relaxed text-destructive"
          >
            <p className="font-medium">{error}</p>
            <p className="mt-1">
              Start the backend with{" "}
              <code className="rounded bg-background/60 px-1 py-0.5 font-mono text-xs">
                npm run dev
              </code>{" "}
              inside{" "}
              <code className="rounded bg-background/60 px-1 py-0.5 font-mono text-xs">
                pizzonic-server
              </code>{" "}
              and reload this page.
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <SlidersHorizontal
                className="mr-1 size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Link
                href={menuHref({ q, location, sort })}
                className={cn(
                  buttonVariants({
                    variant: category ? "outline" : "default",
                    size: "sm",
                  }),
                  "rounded-full transition-all"
                )}
              >
                All categories
              </Link>
              {categories.map((item) => (
                <Link
                  key={item.id}
                  href={menuHref({ q, category: item.slug, location, sort })}
                  className={cn(
                    buttonVariants({
                      variant: category === item.slug ? "default" : "outline",
                      size: "sm",
                    }),
                    "rounded-full transition-all"
                  )}
                >
                  {item.name}
                </Link>
              ))}
            </div>

            {locations.length > 0 ? (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  <MapPin className="size-3.5" aria-hidden="true" />
                  Location
                </span>
                <Link
                  href={menuHref({ q, category, sort })}
                  className={cn(
                    buttonVariants({
                      variant: location ? "outline" : "default",
                      size: "sm",
                    }),
                    "rounded-full transition-all"
                  )}
                >
                  All areas
                </Link>
                {locations.map((area) => (
                  <Link
                    key={area}
                    href={menuHref({ q, category, location: area, sort })}
                    className={cn(
                      buttonVariants({
                        variant: location === area ? "default" : "outline",
                        size: "sm",
                      }),
                      "rounded-full transition-all"
                    )}
                  >
                    {area}
                  </Link>
                ))}
              </div>
            ) : null}

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <ArrowUpDown className="size-3.5" aria-hidden="true" />
                Sort
              </span>
              {(
                [
                  { label: "Name (A–Z)", value: "name" as const },
                  { label: "Price: Low to High", value: "price_asc" as const },
                  { label: "Price: High to Low", value: "price_desc" as const },
                ] as const
              ).map((option) => (
                <Link
                  key={option.value}
                  href={menuHref({ q, category, location, sort: option.value })}
                  className={cn(
                    buttonVariants({
                      variant: sort === option.value ? "default" : "outline",
                      size: "sm",
                    }),
                    "rounded-full transition-all"
                  )}
                >
                  {option.label}
                </Link>
              ))}
            </div>

            {pizzas.length > 0 ? (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {pizzas.map((pizza, index) => (
                  <Reveal key={pizza.id} delay={(index % 3) * 80}>
                    <PizzaCard pizza={pizza} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="mt-10 rounded-2xl border border-dashed bg-card/60 p-12 text-center">
                <p className="font-medium">No pizzas found</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try a different search term, category or location.
                </p>
                <div className="mt-5 flex justify-center">
                  <ButtonLink
                    href="/menu"
                    variant="outline"
                    size="sm"
                    className="rounded-full px-4"
                  >
                    Clear filters
                  </ButtonLink>
                </div>
              </div>
            )}

            {meta && meta.pages > 1 ? (
              <nav
                aria-label="Menu pages"
                className="mt-12 flex items-center justify-center gap-3"
              >
                {page > 1 ? (
                  <ButtonLink
                    href={menuHref({ q, category, location, sort, page: page - 1 })}
                    variant="outline"
                    size="sm"
                    className="rounded-full px-4"
                  >
                    Previous
                  </ButtonLink>
                ) : (
                  <span
                    aria-disabled="true"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "pointer-events-none rounded-full px-4 opacity-50"
                    )}
                  >
                    Previous
                  </span>
                )}

                <span className="text-sm text-muted-foreground">
                  Page {meta.page} of {meta.pages}
                </span>

                {page < meta.pages ? (
                  <ButtonLink
                    href={menuHref({ q, category, location, sort, page: page + 1 })}
                    variant="outline"
                    size="sm"
                    className="rounded-full px-4"
                  >
                    Next
                  </ButtonLink>
                ) : (
                  <span
                    aria-disabled="true"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "pointer-events-none rounded-full px-4 opacity-50"
                    )}
                  >
                    Next
                  </span>
                )}
              </nav>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}
