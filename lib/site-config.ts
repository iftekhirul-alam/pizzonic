import type { UserRole } from "@/lib/auth-types"

/**
 * Single source of truth for anything that appears in more than one place
 * (navbar, footer). Keeps links and copy from drifting apart.
 */
export const siteConfig = {
  name: "Pizzonic",
  tagline: "Wood-fired pizza, delivered while it's still hot.",
  description:
    "Hand-tossed dough, slow-cooked sauce and fresh toppings, baked in a wood-fired oven and delivered across the city.",
  contact: {
    phone: "+1 (555) 018-7246",
    phoneHref: "tel:+15550187246",
    email: "hello@pizzonic.com",
    emailHref: "mailto:hello@pizzonic.com",
    address: "184 Crust Avenue, Naples District, NY 10012",
  },
}

export type NavLink = {
  title: string
  href: string
  /** Dashboard roots use exact matching so sibling pages highlight alone. */
  exact?: boolean
}

/** Links every visitor sees, signed in or not. */
export const mainNav: NavLink[] = [
  { title: "Home", href: "/" },
  { title: "Browse Menu", href: "/menu" },
]

/** Extra links a signed-in user only sees for their own role. */
export const roleNav: Record<UserRole, NavLink[]> = {
  customer: [
    { title: "Dashboard", href: "/dashboard", exact: true },
    { title: "My Orders", href: "/orders" },
  ],
  vendor: [
    { title: "Vendor Dashboard", href: "/vendor", exact: true },
    { title: "Orders", href: "/vendor/orders" },
    { title: "Menu Manager", href: "/vendor/menu" },
  ],
  admin: [
    { title: "Admin Dashboard", href: "/admin", exact: true },
    { title: "Menu Manager", href: "/admin/menu" },
    { title: "Users", href: "/admin/users" },
    { title: "Transactions", href: "/admin/transactions" },
  ],
}

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: "Explore",
    links: [
      { title: "Home", href: "/" },
      { title: "Browse Menu", href: "/menu" },
      { title: "Sign In", href: "/sign-in" },
      { title: "Sign Up", href: "/sign-up" },
    ],
  },
  {
    title: "Account",
    links: [
      { title: "Dashboard", href: "/dashboard" },
      { title: "Profile Settings", href: "/profile" },
      { title: "My Orders", href: "/orders" },
    ],
  },
  {
    title: "Legal",
    links: [
      { title: "Privacy Policy", href: "/privacy" },
      { title: "Terms of Service", href: "/terms" },
    ],
  },
]

export type SocialName = "instagram" | "facebook" | "x" | "youtube"

export const socialLinks: { name: SocialName; label: string; href: string }[] = [
  { name: "instagram", label: "Instagram", href: "https://instagram.com" },
  { name: "facebook", label: "Facebook", href: "https://facebook.com" },
  { name: "x", label: "X", href: "https://x.com" },
  { name: "youtube", label: "YouTube", href: "https://youtube.com" },
]
