"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  Loader2,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react"

import { API_URL } from "@/lib/api-url"
import {
  extractApiError,
  formatPrice,
  type ApiCategory,
  type ApiErrorPayload,
  type ApiPizza,
  type VendorPlan,
} from "@/lib/api"
import { FREE_MENU_LIMIT } from "@/lib/plans"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

/**
 * Vendor menu CRUD. Ownership and the plan limit are enforced by the API;
 * this screen disables "New pizza" early so the limit is visible, not a surprise.
 */
export function VendorMenuManager({
  pizzas,
  categories,
  plan,
  menuLimit,
  variant = "vendor",
}: {
  pizzas: ApiPizza[]
  categories: ApiCategory[]
  plan: VendorPlan
  menuLimit: number | null
  /** Admins see every pizza, including house items and other vendors'. */
  variant?: "vendor" | "admin"
}) {
  const router = useRouter()
  const isAdmin = variant === "admin"
  const [formOpen, setFormOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<ApiPizza | null>(null)
  const [busy, setBusy] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const atLimit = menuLimit !== null && pizzas.length >= menuLimit

  function openCreate() {
    setEditing(null)
    setError(null)
    setFormOpen(true)
  }

  function openEdit(pizza: ApiPizza) {
    setEditing(pizza)
    setError(null)
    setFormOpen(true)
  }

  function closeForm() {
    setFormOpen(false)
    setEditing(null)
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setBusy("save")

    const form = new FormData(event.currentTarget)
    const body = {
      name: String(form.get("name") ?? ""),
      price: Number(form.get("price") ?? 0),
      categoryId: String(form.get("categoryId") ?? ""),
      description: String(form.get("description") ?? ""),
      imageUrl: String(form.get("imageUrl") ?? ""),
      ingredients: String(form.get("ingredients") ?? "")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
      isAvailable: form.get("isAvailable") === "on",
      isVegetarian: form.get("isVegetarian") === "on",
      isSpicy: form.get("isSpicy") === "on",
    }

    try {
      const response = await fetch(
        editing ? `${API_URL}/api/pizzas/${editing.id}` : `${API_URL}/api/pizzas`,
        {
          method: editing ? "PATCH" : "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      )

      const payload = (await response.json().catch(() => null)) as ApiErrorPayload

      if (!response.ok) {
        setError(extractApiError(payload, "Could not save this pizza.").message)
        return
      }

      closeForm()
      router.refresh()
    } catch {
      setError(
        "Could not reach the server. Is pizzonic-server running on port 8000?"
      )
    } finally {
      setBusy(null)
    }
  }

  async function remove(pizza: ApiPizza) {
    if (
      !window.confirm(
        isAdmin
          ? `Delete "${pizza.name}" from the public menu?`
          : `Delete "${pizza.name}" from your menu?`
      )
    ) {
      return
    }

    setError(null)
    setBusy(`delete:${pizza.id}`)

    try {
      const response = await fetch(`${API_URL}/api/pizzas/${pizza.id}`, {
        method: "DELETE",
        credentials: "include",
      })

      const payload = (await response.json().catch(() => null)) as
        | { error?: { message?: string } }
        | null

      if (!response.ok) {
        setError(payload?.error?.message ?? "Could not delete this pizza.")
        return
      }

      router.refresh()
    } catch {
      setError(
        "Could not reach the server. Is pizzonic-server running on port 8000?"
      )
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {isAdmin
            ? `${pizzas.length} item${pizzas.length === 1 ? "" : "s"} live across the platform.`
            : menuLimit === null
              ? `${pizzas.length} item${pizzas.length === 1 ? "" : "s"} · unlimited on Premium.`
              : `${pizzas.length} of ${menuLimit} items used on the Free plan.`}
        </p>

        <div className="flex items-center gap-2">
          {atLimit && !isAdmin ? (
            <ButtonLink href="/vendor#subscription" size="sm">
              <Sparkles />
              Upgrade for unlimited
            </ButtonLink>
          ) : (
            <Button size="sm" onClick={openCreate} disabled={formOpen}>
              <Plus />
              New pizza
            </Button>
          )}
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      {formOpen ? (
        <form
          key={editing?.id ?? "new"}
          onSubmit={handleSubmit}
          className="rounded-xl border bg-card p-5 shadow-sm"
          noValidate
        >
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-medium">
              {editing ? `Edit ${editing.name}` : "New pizza"}
            </h3>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={closeForm}
              aria-label="Close form"
            >
              <X />
            </Button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                name="name"
                required
                minLength={2}
                maxLength={80}
                defaultValue={editing?.name ?? ""}
                placeholder="Margherita"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Price (USD)</Label>
              <Input
                id="price"
                name="price"
                type="number"
                required
                min={0}
                max={1000}
                step="0.01"
                defaultValue={editing?.price ?? ""}
                placeholder="12.50"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="categoryId">Category</Label>
              <select
                id="categoryId"
                name="categoryId"
                required
                defaultValue={editing?.categoryId ?? categories[0]?.id ?? ""}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="imageUrl">Image URL (optional)</Label>
              <Input
                id="imageUrl"
                name="imageUrl"
                type="url"
                defaultValue={editing?.imageUrl ?? ""}
                placeholder="https://images.unsplash.com/…"
              />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              name="description"
              rows={2}
              maxLength={1000}
              defaultValue={editing?.description ?? ""}
              placeholder="Tomato, fior di latte, basil, olive oil."
              className="min-h-16 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>

          <div className="mt-4 space-y-2">
            <Label htmlFor="ingredients">Ingredients (comma separated)</Label>
            <Input
              id="ingredients"
              name="ingredients"
              defaultValue={editing?.ingredients.join(", ") ?? ""}
              placeholder="Tomato, mozzarella, basil"
            />
          </div>

          <fieldset className="mt-4">
            <legend className="text-sm font-medium">Flags</legend>
            <div className="mt-2 flex flex-wrap gap-4 text-sm">
              {[
                {
                  name: "isAvailable",
                  label: "Available",
                  checked: editing?.isAvailable ?? true,
                },
                {
                  name: "isVegetarian",
                  label: "Vegetarian",
                  checked: editing?.isVegetarian ?? false,
                },
                {
                  name: "isSpicy",
                  label: "Spicy",
                  checked: editing?.isSpicy ?? false,
                },
              ].map((flag) => (
                <label key={flag.name} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name={flag.name}
                    defaultChecked={flag.checked}
                    className="size-4 rounded border-input accent-primary"
                  />
                  {flag.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-5 flex flex-wrap gap-2">
            <Button type="submit" disabled={busy !== null}>
              {busy === "save" ? <Loader2 className="animate-spin" /> : null}
              {editing ? "Save changes" : "Add to menu"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={closeForm}
              disabled={busy !== null}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : null}

      {pizzas.length === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <p className="font-medium">
            {isAdmin ? "The menu is empty" : "Your menu is empty"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {isAdmin
              ? "Add a house pizza, or approve a vendor so their menu goes live."
              : "Add your first pizza so customers can order from you."}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {pizzas.map((pizza) => (
            <li
              key={pizza.id}
              className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-4 shadow-sm"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate font-medium">{pizza.name}</h3>
                  {pizza.isPremium ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-highlight px-2 py-0.5 text-xs font-semibold text-highlight-foreground">
                      <Sparkles className="size-3" aria-hidden="true" />
                      Premium
                    </span>
                  ) : null}
                  {!pizza.isAvailable ? (
                    <span className="rounded-full border border-destructive/30 bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">
                      Unavailable
                    </span>
                  ) : null}
                </div>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {pizza.category?.name ?? "Uncategorised"} ·{" "}
                  {formatPrice(pizza.price)}
                  {isAdmin ? (
                    <>
                      {" "}
                      ·{" "}
                      {pizza.vendor
                        ? `from ${pizza.vendor.restaurantName}`
                        : "house menu"}
                    </>
                  ) : null}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => openEdit(pizza)}>
                  <Pencil />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={busy !== null}
                  onClick={() => remove(pizza)}
                >
                  {busy === `delete:${pizza.id}` ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Trash2 />
                  )}
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {!isAdmin && plan === "free" && pizzas.length >= FREE_MENU_LIMIT ? (
        <p className="rounded-md border border-highlight/40 bg-highlight/10 px-3 py-2 text-sm">
          Free plan limit reached ({FREE_MENU_LIMIT} items). Premium removes the
          limit and features your pizzas on the home page.
        </p>
      ) : null}
    </div>
  )
}
