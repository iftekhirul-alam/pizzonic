"use client"

import * as React from "react"
import Image from "next/image"
import { Pizza as PizzaIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/** Main image plus clickable thumbnails for the item detail page. */
export function PizzaGallery({
  images,
  name,
}: {
  images: string[]
  name: string
}) {
  const gallery = images.filter(Boolean)
  const [active, setActive] = React.useState(0)
  const selected = gallery[active] ?? gallery[0]

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border bg-muted shadow-lg">
        {selected ? (
          <Image
            src={selected}
            alt={`${name} pizza`}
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
      </div>

      {gallery.length > 1 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {gallery.map((image, index) => (
            <button
              key={image}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show image ${index + 1} of ${name}`}
              aria-pressed={index === active}
              className={cn(
                "relative size-16 shrink-0 overflow-hidden rounded-lg border-2 transition-colors",
                index === active
                  ? "border-primary"
                  : "border-transparent hover:border-border"
              )}
            >
              <Image
                src={image}
                alt=""
                fill
                sizes="64px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
