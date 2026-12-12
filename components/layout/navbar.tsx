"use client"

import Link from "next/link"

import { useAuth } from "@/components/auth/use-auth"
import { Logo } from "@/components/brand/logo"
import { MobileNav } from "@/components/layout/mobile-nav"
import { NavLink } from "@/components/layout/nav-link"
import { UserMenu } from "@/components/layout/user-menu"
import { ButtonLink } from "@/components/ui/button-link"
import { mainNav, roleNav } from "@/lib/site-config"

export function Navbar() {
  const { user, isLoading } = useAuth()

  const links = user ? [...mainNav, ...roleNav[user.role]] : mainNav

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/85 backdrop-blur supports-backdrop-filter:bg-background/60">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4">
        <Link href="/" className="shrink-0" aria-label="Pizzonic home">
          <Logo priority />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-0.5 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              title={link.title}
              exact={link.exact}
            />
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          {isLoading ? (
            <div
              aria-hidden="true"
              className="hidden h-8 w-24 animate-pulse rounded-md bg-muted sm:block"
            />
          ) : user ? (
            <UserMenu user={user} />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <ButtonLink href="/sign-in" variant="ghost" size="sm">
                Sign In
              </ButtonLink>
              <ButtonLink href="/sign-up" size="sm">
                Sign Up
              </ButtonLink>
            </div>
          )}

          <MobileNav />
        </div>
      </div>
    </header>
  )
}
