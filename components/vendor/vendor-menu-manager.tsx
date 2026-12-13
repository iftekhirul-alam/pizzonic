"use client"

import * as React from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  CheckCircle2,
  Clock3,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
  XCircle,
} from "lucide-react"

import { API_URL } from "@/lib/api-url"
import {
  extractApiError,
  formatPrice,
  type ApiCategory,
  type ApiErrorPayload,
  type ApiPizza,
  type PizzaStatus,
  type VendorPlan,
} from "@/lib/api"
import { FREE_MENU_LIMIT } from "@/lib/plans"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const statusStyles: Record<
  PizzaStatus,
  { label: string; icon: typeof Clock3; className: string }
> = {
  pending: {
    label: "Pending review",
    icon: Clock3,
    className: "border-highlight/40 bg-highlight/10 text-foreground",
  },
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    className: "border-success/30 bg-success/10 text-success",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    className: "border-destructive/30 bg-destructive/10 text-destructive",
  },
}

/**
 * Vendor menu CRUD + admin moderation.
 *
 * - Vendors submit items for review (status "pending") and can only edit their
 *   own. Uploads go through the server's ImgBB proxy so the API key stays off
 *   the client.
 * - Admins see every item, can fix a listing, and approve or reject it.
 *
 * Ownership and plan limits are enforced by the API; disabling buttons early
 * makes the rules visible instead of surprising.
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

  const usedItems = pizzas.filter((pizza) => pizza.status !== "rejected").length
  const atLimit = menuLimit !== null && usedItems >= menuLimit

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

  async function uploadFiles(files: File[]) {
    const urls: string[] = []

    for (const file of files) {
      const data = new FormData()
      data.set("file", file)

      const response = await fetch(`${API_URL}/api/uploads`, {
        method: "POST",
        credentials: "include",
        body: data,
      })

      const payload = (await response.json().catch(() => null)) as
        | { data?: { url?: string }; error?: { message?: string } }
        | null

      if (!response.ok || !payload?.data?.url) {
        throw new Error(
          payload?.error?.message ??
            "Could not upload the image. Add IMGBB_API_KEY to the server environment."
        )
      }

      urls.push(payload.data.url)
    }

    return urls
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setBusy("save")

    const form = new FormData(event.currentTarget)
    const fileInput = form.get("images")

    try {
      const files =
        fileInput instanceof File && fileInput.size > 0
          ? [fileInput]
          : []

      // A multi-file picker hands us more than one entry; FormData only keeps
      // the first, so read the element directly.
      const element = event.currentTarget.elements.namedItem(
        "images"
      ) as HTMLInputElement | null
      const picked = element?.files ? Array.from(element.files) : []

      const uploaded =
        files.length > 0 || picked.length > 0
          ? await uploadFiles(picked.length > 0 ? picked : files)
          : []

      const images =
        uploaded.length > 0 ? uploaded : (editing?.images ?? [])

      if (!isAdmin && images.length === 0) {
        setError("Upload at least one image for this menu item.")
        return
      }

      const body = {
        name: String(form.get("name") ?? ""),
        price: Number(form.get("price") ?? 0),
        categoryId: String(form.get("categoryId") ?? ""),
        description: String(form.get("description") ?? ""),
        location: String(form.get("location") ?? ""),
        images,
        ingredients: String(form.get("ingredients") ?? "")
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
        isAvailable: form.get("isAvailable") === "on",
        isVegetarian: form.get("isVegetarian") === "on",
        isSpicy: form.get("isSpicy") === "on",
      }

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
        setError(extractApiError(payload, "Could not save this menu item.").message)
        return
      }

      closeForm()
      router.refresh()
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not reach the server. Is pizzonic-server running on port 8000?"
      )
    } finally {
      setBusy(null)
    }
  }

  async function review(pizza: ApiPizza, status: "approved" | "rejected") {
    let rejectionReason = ""

    if (status === "rejected") {
      rejectionReason =
        window.prompt(
          `Why is "${pizza.name}" being rejected? (optional, shown to the vendor)`
        ) ?? ""
    }

    setError(null)
    setBusy(`review:${pizza.id}`)

    try {
      const response = await fetch(`${API_URL}/api/pizzas/${pizza.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, rejectionReason }),
      })

      const payload = (await response.json().catch(() => null)) as ApiErrorPayload

      if (!response.ok) {
        setError(
          extractApiError(payload, "Could not update this menu item.").message
        )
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
        setError(payload?.error?.message ?? "Could not delete this menu item.")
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
            ? `${pizzas.length} item${pizzas.length === 1 ? "" : "s"} across the platform.`
            : menuLimit === null
              ? `${usedItems} item${usedItems === 1 ? "" : "s"} · unlimited on Premium.`
              : `${usedItems} of ${menuLimit} items used on the Free plan.`}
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
              Add menu item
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
            <div>
              <h3 className="font-medium">
                {editing ? `Edit ${editing.name}` : "Add a menu item"}
              </h3>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {isAdmin
                  ? "Admin edits go live immediately."
                  : "New items are hidden from customers until an admin approves them."}
              </p>
            </div>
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
              <Label htmlFor="name">Item name</Label>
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
              <Label htmlFor="location">Location (area / city)</Label>
              <Input
                id="location"
                name="location"
                required
                minLength={2}
                maxLength={120}
                defaultValue={editing?.location ?? ""}
                placeholder="Naples District"
              />
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <Label htmlFor="images">
              Item image{editing?.images.length ? " (upload to replace)" : ""}
            </Label>
            <label
              htmlFor="images"
              className="flex cursor-pointer items-center gap-3 rounded-md border border-dashed border-input px-4 py-3 text-sm text-muted-foreground transition-colors hover:border-ring"
            >
              <Upload className="size-4 shrink-0" aria-hidden="true" />
              <span>
                {editing?.images.length
                  ? "Choose new images to replace the current ones."
                  : "Choose a JPG/PNG file. Uploaded to ImgBB."}
              </span>
            </label>
            <input
              id="images"
              name="images"
              type="file"
              accept="image/*"
              multiple
              required={!editing && !isAdmin}
              className="sr-only"
            />
            {editing?.images.length ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {editing.images.map((image) => (
                  <Image
                    key={image}
                    src={image}
                    alt={`${editing.name} preview`}
                    width={72}
                    height={72}
                    className="size-18 rounded-md border object-cover"
                  />
                ))}
              </div>
            ) : null}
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
                  label: "Available for ordering",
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
              {editing ? "Save changes" : "Submit for review"}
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
              : "Add your first menu item so customers can order from you."}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {pizzas.map((pizza) => {
            const status = statusStyles[pizza.status]
            const StatusIcon = status.icon

            return (
              <li
                key={pizza.id}
                className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-4 shadow-sm"
              >
                <div className="relative size-16 shrink-0 overflow-hidden rounded-lg border bg-muted">
                  {pizza.imageUrl ? (
                    <Image
                      src={pizza.imageUrl}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : null}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate font-medium">{pizza.name}</h3>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${status.className}`}
                    >
                      <StatusIcon className="size-3" aria-hidden="true" />
                      {status.label}
                    </span>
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
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                    <span>{pizza.category?.name ?? "Uncategorised"}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatPrice(pizza.price)}</span>
                    {pizza.location ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3" aria-hidden="true" />
                          {pizza.location}
                        </span>
                      </>
                    ) : null}
                    {isAdmin ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>
                          {pizza.vendor
                            ? `from ${pizza.vendor.restaurantName}`
                            : "house menu"}
                        </span>
                      </>
                    ) : null}
                  </p>
                  {pizza.status === "rejected" && pizza.rejectionReason ? (
                    <p className="mt-1 text-sm text-destructive">
                      Reason: {pizza.rejectionReason}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {isAdmin && pizza.status !== "approved" ? (
                    <Button
                      size="sm"
                      disabled={busy !== null}
                      onClick={() => review(pizza, "approved")}
                    >
                      {busy === `review:${pizza.id}` ? (
                        <Loader2 className="animate-spin" />
                      ) : (
                        <CheckCircle2 />
                      )}
                      Approve
                    </Button>
                  ) : null}
                  {isAdmin && pizza.status !== "rejected" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busy !== null}
                      onClick={() => review(pizza, "rejected")}
                    >
                      <XCircle />
                      Reject
                    </Button>
                  ) : null}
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
            )
          })}
        </ul>
      )}

      {!isAdmin && plan === "free" && usedItems >= FREE_MENU_LIMIT ? (
        <p className="rounded-md border border-highlight/40 bg-highlight/10 px-3 py-2 text-sm">
          Free plan limit reached ({FREE_MENU_LIMIT} active items). Premium
          removes the limit and features your menu on the home page.
        </p>
      ) : null}
    </div>
  )
}
