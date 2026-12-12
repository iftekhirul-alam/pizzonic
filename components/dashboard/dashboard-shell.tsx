import type { ReactNode } from "react"
import { Sparkles } from "lucide-react"

/** Shared frame for every dashboard so headings and spacing stay uniform. */
export function DashboardShell({
  role,
  title,
  description,
  actions,
  children,
}: {
  role: string
  title: string
  description: string
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 md:py-16">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {role} dashboard
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
        {actions ? (
          <div className="flex flex-wrap gap-2">{actions}</div>
        ) : null}
      </div>

      <div className="mt-8">{children}</div>
    </div>
  )
}

/**
 * Honest placeholder for features that are planned but not built yet, so the
 * dashboards describe the roadmap from the role table instead of pretending.
 */
export function ComingSoon({
  items,
}: {
  items: { title: string; description: string }[]
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {items.map((item) => (
        <section
          key={item.title}
          className="rounded-xl border border-dashed bg-card/50 p-5"
        >
          <span className="inline-flex items-center gap-1 rounded-full border border-highlight/40 bg-highlight/10 px-2 py-0.5 text-xs font-medium">
            <Sparkles className="size-3" aria-hidden="true" />
            Coming next
          </span>
          <h2 className="mt-3 font-medium">{item.title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
            {item.description}
          </p>
        </section>
      ))}
    </div>
  )
}
