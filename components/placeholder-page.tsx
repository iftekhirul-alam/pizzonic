import { ButtonLink } from "@/components/ui/button-link"

export function PlaceholderPage({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children?: React.ReactNode
}) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 md:py-24">
      <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
        {title}
      </h1>
      <p className="mt-2 text-muted-foreground">{description}</p>

      <div className="mt-8 rounded-lg border border-dashed p-6 text-sm leading-relaxed text-muted-foreground">
        Placeholder page. This will be implemented once the{" "}
        <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs">
          pizzonic-server
        </code>{" "}
        API is in place.
      </div>

      {children}

      <div className="mt-8">
        <ButtonLink href="/" variant="outline">
          Back to home
        </ButtonLink>
      </div>
    </div>
  )
}
