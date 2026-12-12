import type * as React from "react"
import Link from "next/link"
import type { VariantProps } from "class-variance-authority"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * A link that looks like a button.
 *
 * Base UI's `Button` renders a `<button>` (or forces `role="button"` on the
 * element passed to `render`). For navigation that is the wrong semantics, so
 * this applies the same visual variants to a real `<a>` instead.
 */
export function ButtonLink({
  href,
  variant,
  size,
  className,
  ...props
}: React.ComponentProps<typeof Link> & VariantProps<typeof buttonVariants>) {
  return (
    <Link
      href={href}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}
