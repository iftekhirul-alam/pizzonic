import type { Metadata } from "next"
import Link from "next/link"
import { Search, SlidersHorizontal } from "lucide-react"

import { PizzaCard } from "@/components/pizza/pizza-card"
import { Button, buttonVariants } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Input } from "@/components/ui/input"
import {
  ApiError,
  getCategories,
  getPizzas,
  type ApiCategory,
  type ApiPizza,
  type PaginationMeta,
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
  page?: string | string[]
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function menuHref({
  q,
  category,
  page,
}: {
  q?: string
  category?: string
  page?: number
}) {
  const params = new URLSearchParams()
  if (q) params.set("q", q)
  if (category) params.set("category", category)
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
  const parsedPage = Number(first(params.page))
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1

  let categories: ApiCategory[] = []
  let pizzas: ApiPizza[] = []
  let meta: PaginationMeta | null = null
  let error: string | null = null

  try {
    const [categoriesResult, pizzasResult] = await Promise.all([
      getCategories(),
      getPizzas({
        search: q || undefined,
        category: category || undefined,
        page,
        limit: 9,
      }),
    ])

    categories = categoriesResult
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
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:py-16">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Browse the menu
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            {error
              ? "The kitchen is not answering right now."
              : `${meta?.total ?? 0} pizzas${activeCategory ? ` in ${activeCategory.name}` : ""}${q ? ` matching “${q}”` : ""}.`}
          </p>
        </div>

        <form
          action="/menu"
          className="flex w-full max-w-sm items-center gap-2"
          role="search"
        >
          {category ? <input type="hidden" name="category" value={category} /> : null}
          <Input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search pizzas…"
            aria-label="Search pizzas"
          />
          <Button type="submit" size="sm">
            <Search />
            Search
          </Button>
        </form>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-8 rounded-lg border border-destructive/30 bg-destructive/10 p-5 text-sm leading-relaxed text-destructive"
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
      ) : null}

      {!error ? (
        <>
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <SlidersHorizontal
              className="mr-1 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Link
              href={menuHref({ q })}
              className={cn(
                buttonVariants({
                  variant: category ? "outline" : "default",
                  size: "sm",
                }),
                "rounded-full"
              )}
            >
              All
            </Link>
            {categories.map((item) => (
              <Link
                key={item.id}
                href={menuHref({ q, category: item.slug })}
                className={cn(
                  buttonVariants({
                    variant: category === item.slug ? "default" : "outline",
                    size: "sm",
                  }),
                  "rounded-full"
                )}
              >
                {item.name}
              </Link>
            ))}
          </div>

          {pizzas.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {pizzas.map((pizza) => (
                <PizzaCard key={pizza.id} pizza={pizza} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-xl border border-dashed p-10 text-center">
              <p className="font-medium">No pizzas found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try a different search term or category.
              </p>
              <div className="mt-5 flex justify-center">
                <ButtonLink href="/menu" variant="outline" size="sm">
                  Clear filters
                </ButtonLink>
              </div>
            </div>
          )}

          {meta && meta.pages > 1 ? (
            <nav
              aria-label="Menu pages"
              className="mt-10 flex items-center justify-center gap-3"
            >
              {page > 1 ? (
                <ButtonLink
                  href={menuHref({ q, category, page: page - 1 })}
                  variant="outline"
                  size="sm"
                >
                  Previous
                </ButtonLink>
              ) : (
                <span
                  aria-disabled="true"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "pointer-events-none opacity-50"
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
                  href={menuHref({ q, category, page: page + 1 })}
                  variant="outline"
                  size="sm"
                >
                  Next
                </ButtonLink>
              ) : (
                <span
                  aria-disabled="true"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "pointer-events-none opacity-50"
                  )}
                >
                  Next
                </span>
              )}
            </nav>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
