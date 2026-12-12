"use client"
import type { RefObject } from "react"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { EASE } from "@/theme/theme"

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

/** Put in a component root's styles: reveal targets stay hidden until GSAP takes over (no html.js, no hiding). */
export const revealHidden = { ".js & [data-reveal]": { visibility: "hidden" } } as const

/**
 * Scroll reveals for a section. `data-reveal="lines"` masks in line by line,
 * `data-reveal="block"` fades and rises; both play once at "top 85%".
 * Reduced motion: a plain 200ms fade.
 */
export function useScrollReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(() => {
    const root = scope.current
    if (!root) return
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    const splits: SplitText[] = []

    gsap.utils.toArray<HTMLElement>("[data-reveal]", root).forEach((el) => {
      const lines = el.dataset.reveal === "lines"
      ScrollTrigger.create({
        trigger: el, start: "top 85%", once: true,
        onEnter: () => {
          if (reduce) { gsap.to(el, { autoAlpha: 1, duration: 0.2 }); return }
          if (lines) {
            gsap.set(el, { autoAlpha: 1 })
            const split = SplitText.create(el, { type: "lines", mask: "lines" })
            splits.push(split)
            gsap.fromTo(split.lines, { yPercent: 100 }, {
              yPercent: 0, duration: 0.8, ease: EASE.reveal, stagger: 0.06, onComplete: () => split.revert(),
            })
          } else {
            gsap.fromTo(el, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: EASE.reveal })
          }
        },
      })
    })

    return () => splits.forEach((s) => s.revert())
  }, { scope })
}
