"use client"
import { useEffect } from "react"
import Snap from "lenis/snap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useLenis } from "./SmoothScroll"

/**
 * The landing's section snap (docs/brief.md, Scroll rules): Hero, the start of
 * Work, and Contact. Proximity only, so it never traps anyone, and there is no
 * point inside the ribbon: its pinned stretch scrolls freely and only snaps
 * on the way in and out. Fine pointers only, like Lenis itself.
 *
 * Snap points are re-measured on every ScrollTrigger refresh, which is when
 * the ribbon's pin spacing changes the page's height.
 */
export function LandingSnap() {
  const lenis = useLenis()

  useEffect(() => {
    if (!lenis) return
    const snap = new Snap(lenis, { type: "proximity", distanceThreshold: "25%", debounce: 350, duration: 0.9 })
    let removers: (() => void)[] = []

    const measure = () => {
      removers.forEach((r) => r())
      const top = (id: string) => {
        const el = document.getElementById(id)
        return el ? el.getBoundingClientRect().top + window.scrollY : null
      }
      removers = [0, top("work"), top("services"), top("contact")]
        .filter((v): v is number => v !== null)
        .map((v) => snap.add(Math.round(v)))
    }

    measure()
    ScrollTrigger.addEventListener("refresh", measure)
    return () => {
      ScrollTrigger.removeEventListener("refresh", measure)
      snap.destroy()
    }
  }, [lenis])

  return null
}
