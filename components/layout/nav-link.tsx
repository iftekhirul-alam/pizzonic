"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

export function isActivePath(pathname: string, href: string, exact = false) {
  if (href === "/" || exact) {
    return pathname === href
  }

  return pathname === href || pathname.startsWith(`${href}/`)
}

export function NavLink({
  href,
  title,
  className,
  onClick,
  exact,
}: {
  href: string
  title: string
  className?: string
  onClick?: () => void
  /** Use for section roots so nested pages do not keep the parent lit up. */
  exact?: boolean
}) {
  const pathname = usePathname()
  const active = isActivePath(pathname, href, exact)

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200",
        active
          ? "bg-primary/12 text-primary shadow-xs"
          : "text-muted-foreground hover:bg-muted/70 hover:text-foreground",
        className
      )}
    >
      {title}
    </Link>
  )
}
