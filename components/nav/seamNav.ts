"use client"
import { useCallback, useEffect } from "react"
import { usePathname, useRouter } from "@/i18n/navigation"

/**
 * Page changes that open from the seam, like the intro's curtains: the same
 * view transition as the theme toggle (its keyframes are in theme.ts), held
 * until the new page is on screen. Pages are static and prefetched, so that is
 * a frame or two; if one is slow the hold gives up and the page just appears.
 *
 * With `morph`, the next project's thumbnail grows into that project's first
 * image: html[data-morph] names the thumbnail before the change and the image
 * after it, and never both, since one name on two elements cancels the lot.
 */
const HOLD_MS = 1200
let arrived: (() => void) | null = null

export const canTransition = () =>
  typeof document.startViewTransition === "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches

/** Runs `update` inside the transition. */
export function seamTransition(update: () => void | Promise<void>, { morph = false } = {}) {
  if (!canTransition()) { void update(); return }
  const html = document.documentElement
  if (morph) html.dataset.morph = "from"
  const vt = document.startViewTransition(async () => {
    await update()
    if (morph) html.dataset.morph = "to"
  })
  const end = () => { delete html.dataset.morph }
  vt.finished.then(end, end)
  // A skipped transition (a second click, a hidden tab) is not an error.
  vt.ready.catch(() => {})
}

export function useSeamPush() {
  const router = useRouter()
  return useCallback((href: string, options?: { morph?: boolean }) => {
    if (!canTransition()) { router.push(href); return }
    seamTransition(() => new Promise<void>((resolve) => {
      const done = () => { clearTimeout(cap); arrived = null; resolve() }
      const cap = setTimeout(done, HOLD_MS)
      arrived = done
      router.push(href)
    }), options)
  }, [router])
}

/** In the layout: tells a waiting transition that its page has arrived. */
export function SeamArrival() {
  const pathname = usePathname()
  useEffect(() => { arrived?.() }, [pathname])
  return null
}
