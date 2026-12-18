"use client"
import { useEffect, useRef } from "react"
import { useLocale } from "next-intl"

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*+=<>_"
const DURATION = 420
/** How long a scrambled letter holds before it changes, in ms. */
const TICK = 45

/**
 * A mono label that decodes on hover (docs/brief.md, Buttons): its letters
 * scramble and settle left to right, like code compiling. Listens on the link
 * around it, for a mouse only: touch has no hover, and a screen reader never
 * meets the scramble. Latin only: Arabic letters join, so scrambling would
 * break their shapes; /ar keeps the plain colour hover. So does reduced motion.
 *
 * Writes to the text node React rendered, never replaces it.
 */
export function Decode({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const locale = useLocale()

  useEffect(() => {
    const el = ref.current, node = el?.firstChild, host = el?.closest("a, button")
    if (!el || !node || !host || locale === "ar" || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const text = children
    let raf = 0

    const run = (e: Event) => {
      if ((e as PointerEvent).pointerType !== "mouse") return
      cancelAnimationFrame(raf)
      const start = performance.now()
      let tick = -1, out = text
      const step = (now: number) => {
        const t = now - start
        const p = Math.min(t / DURATION, 1)
        // New random letters every TICK ms, not every frame: calmer.
        if (Math.floor(t / TICK) !== tick || p === 1) {
          tick = Math.floor(t / TICK)
          out = ""
          for (let i = 0; i < text.length; i++) {
            const c = text[i]
            out += c === " " || i < p * text.length ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0]
          }
          node.nodeValue = out
        }
        if (p < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }

    host.addEventListener("pointerenter", run)
    return () => {
      host.removeEventListener("pointerenter", run)
      cancelAnimationFrame(raf)
      node.nodeValue = text
    }
  }, [children, locale])

  return <span ref={ref}>{children}</span>
}
