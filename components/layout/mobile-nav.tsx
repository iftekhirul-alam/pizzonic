"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Menu as MenuIcon } from "lucide-react"

import { useAuth } from "@/components/auth/use-auth"
import { Logo } from "@/components/brand/logo"
import { NavLink } from "@/components/layout/nav-link"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { ButtonLink } from "@/components/ui/button-link"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { mainNav, roleNav } from "@/lib/site-config"
import { dashboardPathFor } from "@/lib/roles"

export function MobileNav() {
  const { user, signOut } = useAuth()
  const router = useRouter()
  const [open, setOpen] = React.useState(false)

  const close = () => setOpen(false)
  const links = user ? [...mainNav, ...roleNav[user.role]] : mainNav

  async function handleSignOut() {
    await signOut()
    setOpen(false)
    router.push("/")
    router.refresh()
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Open navigation menu"
          />
        }
      >
        <MenuIcon />
      </SheetTrigger>

      <SheetContent side="right" className="w-80 p-0">
        <SheetHeader className="border-b">
          <SheetTitle render={<div />}>
            <Logo />
          </SheetTitle>
          <SheetDescription className="sr-only">
            Site navigation and account actions
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-1 p-3">
          {links.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              title={link.title}
              exact={link.exact}
              onClick={close}
              className="px-3 py-2.5"
            />
          ))}
        </div>

        <div className="mt-auto border-t p-3">
          {user ? (
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2 px-3 py-2">
                <Avatar>
                  {user.image ? <AvatarImage src={user.image} alt="" /> : null}
                  <AvatarFallback>
                    {user.name.slice(0, 1).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{user.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </div>
              <NavLink
                href={dashboardPathFor(user.role)}
                title="Dashboard"
                onClick={close}
                className="px-3 py-2.5"
              />
              <NavLink
                href="/profile"
                title="Profile Settings"
                onClick={close}
                className="px-3 py-2.5"
              />
              <Button
                variant="ghost"
                className="justify-start px-3 text-destructive hover:text-destructive"
                onClick={handleSignOut}
              >
                Log out
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <ButtonLink
                href="/sign-in"
                variant="outline"
                onClick={close}
              >
                Sign In
              </ButtonLink>
              <ButtonLink href="/sign-up" onClick={close}>
                Sign Up
              </ButtonLink>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
