/**
 * Client-side mirror of the server plan rules (`pizzonic-server/src/lib/plans.ts`).
 * Keep the numbers and copy in sync; the server remains the enforcement point.
 */
export const FREE_MENU_LIMIT = 3
export const PREMIUM_PRICE_LABEL = "$19/month"

export const premiumBenefits = [
  "Unlimited active menu items (Free plan: 3)",
  "Featured placement on the home page",
  'A "Premium" badge on every menu item',
]
