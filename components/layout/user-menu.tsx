"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Settings,
  Store,
} from "lucide-react"

import { useAuth } from "@/components/auth/use-auth"
import type { AuthUser } from "@/lib/auth-types"
import { dashboardPathFor } from "@/lib/roles"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function UserMenu({ user }: { user: AuthUser }) {
  const { signOut } = useAuth()
  const router = useRouter()

  // Each role has its own dashboard; customers also have the order history.
  const dashboardHref = dashboardPathFor(user.role)

  async function handleSignOut() {
    await signOut()
    toast.success("Signed out.")
    router.push("/")
    router.refresh()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="h-9 gap-2 pr-2 pl-1"
            aria-label="Open profile menu"
          />
        }
      >
        <Avatar size="sm">
          {user.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback>{initials(user.name)}</AvatarFallback>
        </Avatar>
        <span className="hidden max-w-32 truncate text-sm font-medium sm:inline">
          {user.name}
        </span>
        <ChevronDown className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60">
        <div className="flex items-center gap-2 px-2 py-2">
          <Avatar>
            {user.image ? <AvatarImage src={user.image} alt="" /> : null}
            <AvatarFallback>{initials(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <DropdownMenuSeparator />

        <DropdownMenuItem render={<Link href={dashboardHref} />}>
          <LayoutDashboard />
          Dashboard
        </DropdownMenuItem>
        {user.role === "customer" ? (
          <DropdownMenuItem render={<Link href="/dashboard#become-vendor" />}>
            <Store />
            Become a vendor
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem render={<Link href="/profile" />}>
          <Settings />
          Profile Settings
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
          <LogOut />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
