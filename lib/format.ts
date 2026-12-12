/** UTC keeps server-rendered and client-rendered output identical. */
export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value))
}

/** Short, human-friendly reference for an order id. */
export function orderNumber(id: string) {
  return `#${id.slice(-6).toUpperCase()}`
}
