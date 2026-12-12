"use client"
import { useEffect, useSyncExternalStore, type ReactNode } from "react"
import Lenis from "lenis"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import "lenis/dist/lenis.css"

gsap.registerPlugin(ScrollTrigger)

/**
 * Lenis smooth scroll, driven by GSAP's ticker so ScrollTrigger and the scroll
 * share one clock. Fine pointers only: touch keeps native scrolling, and so
 * does reduced motion. Everything else talks to scroll through the helpers
 * below, which fall back to native scrolling when Lenis isn't running.
 */
let lenis: Lenis | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export const useLenis = () =>
  useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb) },
    () => lenis,
    () => null,
  )

/** Freeze the page (the intro, the project overlay, the mobile menu). */
export function lockScroll() {
  lenis?.stop()
  document.documentElement.style.overflow = "hidden"
}

export function unlockScroll() {
  document.documentElement.style.overflow = ""
  lenis?.start()
}

export function scrollToTarget(target: string | HTMLElement | number, { immediate = false } = {}) {
  if (lenis) { lenis.scrollTo(target, { immediate, duration: 1.2 }); return }
  const behavior: ScrollBehavior = immediate || matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
  if (typeof target === "number") { window.scrollTo({ top: target, behavior }); return }
  const el = typeof target === "string" ? document.querySelector(target) : target
  el?.scrollIntoView({ behavior, block: "start" })
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    const fine = matchMedia("(pointer: fine)").matches
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!fine || reduce) return

    const instance = new Lenis({ autoRaf: false })
    instance.on("scroll", ScrollTrigger.update)
    const tick = (time: number) => instance.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    // The intro may have frozen the page before Lenis existed.
    if (document.documentElement.style.overflow === "hidden") instance.stop()
    lenis = instance
    emit()

    return () => {
      gsap.ticker.remove(tick)
      instance.destroy()
      lenis = null
      emit()
    }
  }, [])

  return children
}
