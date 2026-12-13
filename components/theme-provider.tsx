"use client"

import * as React from "react"

export type Theme = "light" | "dark" | "system"
export type ResolvedTheme = "light" | "dark"

const STORAGE_KEY = "theme"
const MEDIA_QUERY = "(prefers-color-scheme: dark)"

const themeListeners = new Set<() => void>()

function readStoredTheme(): Theme {
  if (typeof window === "undefined") return "system"
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw === "light" || raw === "dark" || raw === "system" ? raw : "system"
  } catch {
    return "system"
  }
}

function readSystemDark(): boolean {
  if (typeof window === "undefined") return false
  return window.matchMedia(MEDIA_QUERY).matches
}

function emitThemeChange() {
  for (const listener of themeListeners) {
    listener()
  }
}

function applyThemeToDom(resolved: ResolvedTheme, disableTransitions: boolean) {
  if (typeof document === "undefined") return

  let cleanupStyle: HTMLStyleElement | null = null
  if (disableTransitions) {
    cleanupStyle = document.createElement("style")
    cleanupStyle.appendChild(
      document.createTextNode(
        "*,*::before,*::after{transition:none!important}"
      )
    )
    document.head.appendChild(cleanupStyle)
  }

  const root = document.documentElement
  root.classList.remove("light", "dark")
  root.classList.add(resolved)
  root.style.colorScheme = resolved

  if (cleanupStyle) {
    void window.getComputedStyle(document.body)
    const styleNode = cleanupStyle
    setTimeout(() => {
      styleNode.remove()
    }, 1)
  }
}

function subscribeTheme(listener: () => void) {
  themeListeners.add(listener)

  const media = window.matchMedia(MEDIA_QUERY)
  const onMedia = () => emitThemeChange()
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      emitThemeChange()
    }
  }

  media.addEventListener("change", onMedia)
  window.addEventListener("storage", onStorage)

  return () => {
    themeListeners.delete(listener)
    media.removeEventListener("change", onMedia)
    window.removeEventListener("storage", onStorage)
  }
}

function setStoredTheme(next: Theme) {
  try {
    window.localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Ignore storage quota / private mode failures.
  }

  const resolved: ResolvedTheme =
    next === "system" ? (readSystemDark() ? "dark" : "light") : next
  applyThemeToDom(resolved, true)
  emitThemeChange()
}

export function useTheme() {
  const theme = React.useSyncExternalStore(
    subscribeTheme,
    readStoredTheme,
    (): Theme => "system"
  )
  const systemDark = React.useSyncExternalStore(
    subscribeTheme,
    readSystemDark,
    () => false
  )

  const resolvedTheme: ResolvedTheme =
    theme === "system" ? (systemDark ? "dark" : "light") : theme

  return {
    theme,
    resolvedTheme,
    setTheme: setStoredTheme,
  }
}

/**
 * React 19-safe theme provider (no inline `<script>` rendered inside a client
 * component; initial theme class is applied by `beforeInteractive` script in
 * `app/layout.tsx`).
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { resolvedTheme } = useTheme()

  React.useEffect(() => {
    applyThemeToDom(resolvedTheme, false)
  }, [resolvedTheme])

  return (
    <>
      <ThemeHotkey />
      {children}
    </>
  )
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  )
}

function ThemeHotkey() {
  const { resolvedTheme, setTheme } = useTheme()

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      // Not every "keydown" that reaches window is a real keyboard event.
      // Synthesised events (dev tools, extensions, automation) can arrive
      // without `key`, so check before touching it.
      if (!(event instanceof KeyboardEvent) || typeof event.key !== "string") {
        return
      }

      if (event.defaultPrevented || event.repeat || event.isComposing) {
        return
      }

      if (event.metaKey || event.ctrlKey || event.altKey) {
        return
      }

      if (event.key.toLowerCase() !== "d") {
        return
      }

      if (isTypingTarget(event.target)) {
        return
      }

      setTheme(resolvedTheme === "dark" ? "light" : "dark")
    }

    window.addEventListener("keydown", onKeyDown)

    return () => {
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [resolvedTheme, setTheme])

  return null
}
