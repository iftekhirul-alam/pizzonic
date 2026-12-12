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
    <span className={cn("group/logo flex items-center gap-2.5", className)}>
      <Image
        src="/image/pizzonicLogo.png"
        alt={showWordmark ? "" : "Pizzonic"}
        width={40}
        height={40}
        priority={priority}
        className="h-9 w-auto transition-transform duration-300 ease-out group-hover/logo:scale-105 group-hover/logo:-rotate-6"
      />
      {showWordmark && (
        <span className="font-display text-lg font-bold tracking-tight">
          Pizz<span className="text-brand">onic</span>
        </span>
      )}
    </span>
  )
}
