import Image from "next/image"

import { cn } from "@/lib/utils"

/**
 * Brand mark. The artwork lives at `public/image/pizzonicLogo.png`; the
 * wordmark is rendered as text so the name still reads if the image is slow
 * or missing.
 */
export function Logo({
  className,
  showWordmark = true,
  priority = false,
}: {
  className?: string
  showWordmark?: boolean
  priority?: boolean
}) {
  return (
    <span className={cn("flex items-center gap-2", className)}>
      <Image
        src="/image/pizzonicLogo.png"
        alt={showWordmark ? "" : "Pizzonic"}
        width={40}
        height={40}
        priority={priority}
        className="h-9 w-auto"
      />
      {showWordmark && (
        <span className="text-lg font-semibold tracking-tight">Pizzonic</span>
      )}
    </span>
  )
}
