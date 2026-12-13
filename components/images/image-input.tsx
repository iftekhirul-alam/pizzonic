/* eslint-disable @next/next/no-img-element -- user-supplied image hosts */
"use client"

import * as React from "react"
import { ImagePlus, Link2, Loader2, Upload, X } from "lucide-react"
import { toast } from "sonner"

import { apiFetch } from "@/lib/api-client"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

const MAX_BYTES = 5 * 1024 * 1024
const MAX_IMAGES = 5

/**
 * Image field with two ways in, as requested: upload a file through the ImgBB
 * proxy, or paste an existing image URL. The server keeps the API key; this
 * component only ever receives the final URL.
 *
 * `multiple` powers menu galleries. With `multiple={false}` (profile photo) a
 * new choice replaces the current image.
 */
export function ImageInput({
  value,
  onChange,
  label = "Image",
  description,
  multiple = false,
  required = false,
  disabled = false,
  allowUpload = true,
  id = "image",
}: {
  value: string[]
  onChange: (urls: string[]) => void
  label?: string
  description?: string
  multiple?: boolean
  required?: boolean
  disabled?: boolean
  allowUpload?: boolean
  id?: string
}) {
  const [mode, setMode] = React.useState<"upload" | "url">(
    allowUpload ? "upload" : "url"
  )
  const activeMode = allowUpload ? mode : "url"
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [urlDraft, setUrlDraft] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)
  const atMax = multiple && value.length >= MAX_IMAGES

  function commit(urls: string[]) {
    if (urls.length === 0) return
    if (multiple) {
      onChange([...new Set([...value, ...urls])].slice(0, MAX_IMAGES))
    } else {
      onChange([urls[urls.length - 1]])
    }
  }

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return

    if (multiple && value.length + files.length > MAX_IMAGES) {
      const message = `You can add up to ${MAX_IMAGES} images. Remove one before adding more.`
      setError(message)
      toast.error(message)
      if (inputRef.current) inputRef.current.value = ""
      return
    }

    setError(null)
    setBusy(true)

    try {
      const uploaded: string[] = []

      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          throw new Error(`${file.name} is not an image file.`)
        }
        if (file.size > MAX_BYTES) {
          throw new Error(`${file.name} is larger than 5 MB.`)
        }

        const body = new FormData()
        body.set("file", file)

        const response = await apiFetch("/api/uploads", {
          method: "POST",
          body,
        })

        const payload = (await response.json().catch(() => null)) as
          | { data?: { url?: string }; error?: { message?: string } }
          | null

        const url = payload?.data?.url
        if (!response.ok || !url) {
          throw new Error(
            payload?.error?.message ??
              "Could not upload this image. Check the ImgBB configuration."
          )
        }

        uploaded.push(url)
        if (!multiple) break
      }

      commit(uploaded)
      toast.success(
        uploaded.length === 1
          ? "Image uploaded."
          : `${uploaded.length} images uploaded.`
      )
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Could not upload this image."
      setError(message)
      toast.error(message)
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  function addUrl() {
    const url = urlDraft.trim()
    if (!url) return

    if (!/^https:\/\//i.test(url)) {
      const message = "Image URL must start with https://."
      setError(message)
      toast.error(message)
      return
    }

    if (atMax) {
      const message = `You can add up to ${MAX_IMAGES} images. Remove one before adding more.`
      setError(message)
      toast.error(message)
      return
    }

    setError(null)
    commit([url])
    setUrlDraft("")
    toast.success("Image URL added.")
  }

  function removeAt(index: number) {
    onChange(value.filter((_, position) => position !== index))
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor={activeMode === "upload" ? `${id}-file` : `${id}-url`}>
          {label}
          {required ? <span className="text-destructive"> *</span> : null}
        </Label>

        {allowUpload ? (
          <div
            role="tablist"
            aria-label={`${label} source`}
            className="inline-flex rounded-md border bg-muted/50 p-0.5"
          >
            {(
              [
                { mode: "upload" as const, label: "Upload", icon: Upload },
                { mode: "url" as const, label: "Image URL", icon: Link2 },
              ]
            ).map((option) => (
              <button
                key={option.mode}
                type="button"
                role="tab"
                aria-selected={activeMode === option.mode}
                onClick={() => {
                  setMode(option.mode)
                  setError(null)
                }}
                disabled={disabled || busy}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors",
                  activeMode === option.mode
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <option.icon className="size-3.5" aria-hidden="true" />
                {option.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {description ? (
        <p className="text-xs text-muted-foreground">{description}</p>
      ) : null}

      {activeMode === "upload" ? (
        <>
          <input
            ref={inputRef}
            id={`${id}-file`}
            type="file"
            accept="image/*"
            multiple={multiple}
            className="sr-only"
            disabled={disabled || busy || atMax}
            onChange={(event) => handleFiles(event.target.files)}
          />
          <Button
            type="button"
            variant="outline"
            disabled={disabled || busy || atMax}
            onClick={() => inputRef.current?.click()}
            className="h-auto w-full justify-start gap-3 rounded-md border-dashed px-4 py-3 text-left font-normal text-muted-foreground hover:text-foreground"
          >
            {busy ? (
              <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />
            ) : (
              <ImagePlus className="size-4 shrink-0" aria-hidden="true" />
            )}
            <span>
              {busy
                ? "Uploading to ImgBB…"
                : atMax
                  ? `Maximum of ${MAX_IMAGES} images reached`
                  : multiple
                    ? "Choose one or more image files"
                    : "Choose an image file"}
              <span className="block text-xs">
                JPG, PNG, GIF or WebP · up to 5 MB each
              </span>
            </span>
          </Button>
        </>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <Input
            id={`${id}-url`}
            type="url"
            inputMode="url"
            value={urlDraft}
            onChange={(event) => setUrlDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault()
                addUrl()
              }
            }}
            placeholder="https://example.com/pizza.jpg"
            disabled={disabled || busy || atMax}
            className="min-w-0 flex-1"
          />
          <Button
            type="button"
            variant="outline"
            onClick={addUrl}
            disabled={disabled || busy || atMax || urlDraft.trim().length === 0}
          >
            {multiple ? "Add" : "Use URL"}
          </Button>
        </div>
      )}

      {error ? (
        <p
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      {value.length > 0 ? (
        <ul className="flex flex-wrap gap-2 pt-1">
          {value.map((url, index) => (
            <li
              key={`${url}-${index}`}
              className="group relative size-20 overflow-hidden rounded-lg border bg-muted"
            >
              <img
                src={url}
                alt={`Selected image ${index + 1}`}
                className="size-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeAt(index)}
                disabled={disabled || busy}
                aria-label={`Remove image ${index + 1}`}
                className="absolute top-1 right-1 inline-flex size-5 items-center justify-center rounded-full bg-foreground/80 text-background opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
              {index === 0 && multiple ? (
                <span className="absolute bottom-1 left-1 rounded bg-foreground/75 px-1.5 py-0.5 text-[10px] font-medium text-background">
                  Thumbnail
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-md border border-dashed px-3 py-2 text-xs text-muted-foreground">
          No image selected yet.
        </p>
      )}
    </div>
  )
}
