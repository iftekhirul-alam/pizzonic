"use client"

import { useRouter } from "next/navigation"
import { ShieldCheck, User } from "lucide-react"

import { signIn } from "@/lib/auth-store"
import { Button } from "@/components/ui/button"
import { demoAdmin, demoCustomer } from "@/lib/demo-users"

/**
 * Temporary stand-in for real credentials. Once `pizzonic-server` exposes
 * `POST /api/auth/login`, this component gets replaced by a real form.
 */
export function DemoAuthActions() {
  const router = useRouter()

  function continueAs(which: "customer" | "admin") {
    signIn(which === "admin" ? demoAdmin : demoCustomer)
    router.push(which === "admin" ? "/dashboard" : "/")
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Button onClick={() => continueAs("customer")}>
        <User />
        Continue as customer
      </Button>
      <Button variant="outline" onClick={() => continueAs("admin")}>
        <ShieldCheck />
        Continue as admin
      </Button>
    </div>
  )
}
