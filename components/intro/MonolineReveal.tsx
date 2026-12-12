"use client"
import { useRef, useState } from "react"
import { styled } from "@mui/material/styles"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin"
import { MONOLINE_POINTS } from "@/components/logo/Monoline"
import { lockScroll, unlockScroll } from "@/components/providers/SmoothScroll"
import { tone } from "@/theme/theme"
import { cueHero, introDone } from "./signal"

gsap.registerPlugin(useGSAP, DrawSVGPlugin)

/** The hold after the seam waits for the fonts, but never longer than this. */
const HOLD_CAP_MS = 1200

/** When the crown splits: it holds whole for 0.3s after the seam is up (0.8s). */
const CUT = 1.1

/**
 * The landing's opening (docs/brief.md, Intro reveal): the Monoline draws, its
 * dot stretches into a lilac seam, the crown splits into two Ms, and two
 * panels slide apart like curtains with an M riding each inner edge. About
 * 2.1s, once per session, never on /pricing or /stack (components/intro/boot.ts).
 *
 * The hero is rendered underneath from the first paint; this only covers it.
 * Click or any key jumps to the end. Reduced motion: the static logo, then a
 * 200ms fade.
 *
 * Every left/right in here is an inline style on purpose. The Arabic style
 * cache flips physical properties, and the curtains must part the same way in
 * both languages (the mark is symmetric, the motion is not).
 */
export function MonolineReveal() {
  const root = useRef<HTMLDivElement>(null)
  const [done, setDone] = useState(false)

  useGSAP(() => {
    const html = document.documentElement
    if (html.getAttribute("data-intro") === "skip") { setDone(true); return }

    lockScroll()
    const finish = () => {
      html.setAttribute("data-intro", "skip")
      unlockScroll()
      cueHero()
      introDone()
      setDone(true)
    }

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(".mm-full", { autoAlpha: 1 })
      gsap.timeline({ onComplete: finish })
        .call(cueHero, [], 0)
        .to(root.current, { autoAlpha: 0, duration: 0.2, delay: 0.4 })
      return
    }

    const ready = () => Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, HOLD_CAP_MS)),
    ])

    const tl = gsap.timeline({ onComplete: finish })
    tl
      // 1. The line draws left to right; the dot lands.
      .fromTo(".mm-line", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.6, ease: "power2.inOut" }, 0)
      .set(".mm-full", { autoAlpha: 1 }, 0)
      .fromTo(".mm-dot", { scale: 0, svgOrigin: "60 64" }, { scale: 1, duration: 0.2, ease: "back.out(2)" }, 0.5)
      // 2. The dot stretches up into the seam.
      .fromTo(".mm-seam", { scaleY: 0, svgOrigin: "60 70" }, { scaleY: 1, duration: 0.2, ease: "power3.out" }, 0.6)
      .to(".mm-dot", { autoAlpha: 0, duration: 0.05 }, 0.7)
      // The crown holds whole for 0.3s, then waits for the fonts if they are still
      // not in (capped). The two overlap: they do not add up.
      .addPause(CUT, () => { ready().then(() => tl.resume()) })
      // 3. Swap the line for its two halves; each grows its own leg at x 60.
      .set(".mm-line", { autoAlpha: 0 }, CUT)
      .set(".mm-half, .mm-edge", { autoAlpha: 1 }, CUT)
      .to(".mm-panel-left", { x: -10, duration: 0.3, ease: "power3.inOut" }, CUT)
      .to(".mm-panel-right", { x: 10, duration: 0.3, ease: "power3.inOut" }, CUT)
      .fromTo(".mm-leg", { drawSVG: "0%" }, { drawSVG: "100%", duration: 0.3, ease: "power3.inOut" }, CUT)
      // 4. The Ms part and open onto the hero.
      .to(".mm-panel-left", { xPercent: -100, duration: 0.7, ease: "expo.inOut" }, CUT + 0.3)
      .to(".mm-panel-right", { xPercent: 100, duration: 0.7, ease: "expo.inOut" }, CUT + 0.3)
      .to(".mm-seam", { autoAlpha: 0, duration: 0.15 }, CUT + 0.3)
      // The hero copy starts entering while the curtains are still moving.
      .call(cueHero, [], CUT + 0.6)

    const skip = () => tl.progress(1)
    window.addEventListener("pointerdown", skip, { once: true })
    window.addEventListener("keydown", skip, { once: true })
    return () => {
      window.removeEventListener("pointerdown", skip)
      window.removeEventListener("keydown", skip)
    }
  }, { scope: root })

  if (done) return null

  const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinejoin: "round", strokeLinecap: "round" } as const
  return (
    <Overlay ref={root} aria-hidden="true">
      <Panel className="mm-panel-left" style={{ left: 0 }}>
        <Edge className="mm-edge" style={{ right: 0 }} />
        <Half className="mm-half" viewBox="0 0 60 72" style={{ right: 0 }}>
          <polyline points="2,70 2,2 31,52 60,2" {...stroke} />
          <line className="mm-leg" x1="60" y1="2" x2="60" y2="70" {...stroke} />
        </Half>
      </Panel>
      <Panel className="mm-panel-right" style={{ right: 0 }}>
        <Edge className="mm-edge" style={{ left: 0 }} />
        <Half className="mm-half" viewBox="60 0 60 72" style={{ left: 0 }}>
          <line className="mm-leg" x1="60" y1="2" x2="60" y2="70" {...stroke} />
          <polyline points="60,2 89,52 118,2 118,70" {...stroke} />
        </Half>
      </Panel>
      <Full
        className="mm-full"
        viewBox="0 0 120 72"
        style={{ left: "50%", marginLeft: "calc(var(--mark) / -2)" }}
      >
        <polyline className="mm-line" points={MONOLINE_POINTS} {...stroke} />
        <line className="mm-seam" x1="60" y1="8" x2="60" y2="70" stroke={tone("accent")} strokeWidth={1} vectorEffect="non-scaling-stroke" />
        <circle className="mm-dot" cx="60" cy="64" r="2.2" fill={tone("accent")} />
      </Full>
    </Overlay>
  )
}

const Overlay = styled("div")({
  "--mark": "240px",
  "@media (max-width: 600px)": { "--mark": "160px" },
  position: "fixed", inset: 0, zIndex: 100, display: "none", color: tone("ink"),
  // Shown only once JS is known to run, and never on a skipped visit.
  ".js &": { display: "block" },
  '[data-intro="skip"] &': { display: "none" },
})

const Panel = styled("div")({
  position: "absolute", top: 0, bottom: 0, width: "50%", background: tone("bg"),
})

const Edge = styled("span")({
  position: "absolute", top: 0, bottom: 0, width: 1, background: tone("accent"), visibility: "hidden",
})

const Half = styled("svg")({
  position: "absolute", top: "50%",
  width: "calc(var(--mark) / 2)", height: "calc(var(--mark) * 0.6)", marginTop: "calc(var(--mark) * -0.3)",
  overflow: "visible", visibility: "hidden",
})

const Full = styled("svg")({
  position: "absolute", top: "50%",
  width: "var(--mark)", height: "calc(var(--mark) * 0.6)", marginTop: "calc(var(--mark) * -0.3)",
  overflow: "visible", visibility: "hidden",
})
