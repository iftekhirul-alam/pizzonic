/** Skeleton shown while the menu server component loads. */
export default function MenuLoading() {
  return (
    <div className="animate-pulse">
      <section className="border-b bg-oven-mesh">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-12 md:flex-row md:items-end md:justify-between md:py-14">
          <div className="space-y-3">
            <div className="h-3 w-28 rounded bg-muted" />
            <div className="h-9 w-64 rounded bg-muted" />
            <div className="h-4 w-80 max-w-full rounded bg-muted" />
          </div>
          <div className="h-12 w-full max-w-sm rounded-full bg-muted" />
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-4 py-10 md:py-12">
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="h-8 w-24 rounded-full bg-muted" />
          ))}
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-2xl border bg-card"
            >
              <div className="aspect-[4/3] bg-muted" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-20 rounded bg-muted" />
                <div className="h-5 w-40 rounded bg-muted" />
                <div className="h-4 w-full rounded bg-muted" />
                <div className="h-4 w-2/3 rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
