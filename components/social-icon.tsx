import type { SocialName } from "@/lib/site-config"

/**
 * Brand glyphs are inlined because the installed lucide version no longer
 * ships social/brand icons (they were removed upstream).
 */
const paths: Record<SocialName, React.ReactNode> = {
  instagram: (
    <>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="none" />
      <circle cx="12" cy="12" r="4.5" fill="none" />
      <circle cx="17.6" cy="6.4" r="1.2" stroke="none" />
    </>
  ),
  facebook: (
    <path
      stroke="none"
      d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.25-1.5 1.55-1.5h1.65V4.6c-.3 0-1.3-.1-2.45-.1-2.4 0-4.05 1.5-4.05 4.2v2.2H7.5V14h2.7v8h3.3Z"
    />
  ),
  x: (
    <path
      stroke="none"
      d="M17.5 3h3.1l-6.8 7.8L21.8 21h-6.2l-4.9-6.4L5.1 21H2l7.3-8.3L2.4 3h6.4l4.4 5.8L17.5 3Zm-1.1 16.1h1.7L7.7 4.8H5.9l10.5 14.3Z"
    />
  ),
  youtube: (
    <path
      stroke="none"
      d="M21.6 7.2c-.2-.9-.9-1.6-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4c-.9.2-1.6.9-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8c.2.9.9 1.6 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4c.9-.2 1.6-.9 1.8-1.8.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15.2V8.8l5.5 3.2L10 15.2Z"
    />
  ),
}

export function SocialIcon({
  name,
  className,
}: {
  name: SocialName
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {paths[name]}
    </svg>
  )
}
