import type * as React from "react"

export function StatusPageCard({
  badge,
  title,
  description,
  icon,
  children,
}: {
  badge: string
  title: string
  description: string
  icon?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <div className="bg-oven-mesh flex min-h-[65vh] items-center justify-center px-4 py-16 md:py-24">
      <div className="animate-fade-up w-full max-w-lg rounded-2xl border bg-card p-8 text-center shadow-md sm:p-10">
        {icon ? (
          <div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            {icon}
          </div>
        ) : null}

        <span className="inline-block rounded-full border border-primary/25 bg-primary/8 px-3 py-0.5 text-xs font-semibold tracking-wider text-primary uppercase">
          {badge}
        </span>

        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>

        {children ? (
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {children}
          </div>
        ) : null}
      </div>
    </div>
  )
}
