"use client"
import dynamic from "next/dynamic"
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react"
import { keyframes, styled } from "@mui/material/styles"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useLocale, useTranslations } from "next-intl"
import type { Locale } from "@/i18n/routing"
import { projects as projectsFor } from "@/content/projects"
import atlas from "@/content/atlas.json"
import { isIntroDone, onIntroDone } from "@/components/intro/signal"
import { DESKTOP, LAYOUT, TYPE, tone } from "@/theme/theme"
import { ProjectOverlay } from "./ProjectOverlay"
import { RibbonFallback } from "./RibbonFallback"
import { openProject, useProjectParam } from "./projectParam"
import type { RibbonCard } from "./Ribbon"

gsap.registerPlugin(useGSAP, ScrollTrigger)

// Three.js and R3F stay out of the initial bundle: this chunk is requested
// only once the intro is over, only where the ribbon will run, and on a phone
// only once the visitor scrolls (parsing it on a slow phone during the load
// would cost the page its speed score).
const Ribbon = dynamic(() => import("./Ribbon"), { ssr: false })

/** How long the ribbon stays pinned, in viewport heights of scroll. */
const PIN = "+=350%"

/**
 * The Work section (docs/brief.md, Work ribbon).
 *
 * `data-ribbon`: "on" with WebGL and motion allowed, "off" otherwise, absent
 * on the server. CSS shows the pinned stage from the first paint when motion
 * is allowed (so nothing below the hero jumps when JS decides) and falls back
 * to the list when it is "off" or without JavaScript. On a phone the camera
 * backs off until the front card fits, and the spiral's sides run off screen.
 */
export function WorkSection() {
  const locale = useLocale() as Locale
  const t = useTranslations("work")
  const list = projectsFor(locale)
  const cards: RibbonCard[] = list.flatMap((p, i) => p.cards.map((c) => ({ key: `${p.slug}:${c.kind}`, slug: p.slug, project: i })))

  const ribbon = useSyncExternalStore(subscribeSupport, support, () => "pending" as const)
  const introOver = useSyncExternalStore(subscribeIntro, isIntroDone, () => false)
  const wanted = useSyncExternalStore(subscribeScrolled, isWanted, () => false)
  const { current: overlay } = useProjectParam()

  const [focus, setFocus] = useState(0)
  const [ready, setReady] = useState(false)
  const [onScreen, setOnScreen] = useState(false)
  const progress = useRef(0)
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const cursor = useRef<HTMLDivElement>(null)
  const titleId = useId()

  // Start the atlas (~470KB) when the intro ends, so it downloads beside the
  // 3D chunk instead of after it. Network only: nothing is parsed or decoded,
  // so the phone's load metrics are untouched.
  useEffect(() => {
    if (ribbon === "on" && introOver) prefetchAtlas()
  }, [ribbon, introOver])

  useGSAP(() => {
    if (ribbon !== "on") return
    ScrollTrigger.create({
      trigger: stage.current, start: "top top", end: PIN, pin: true,
      onUpdate: (self) => { progress.current = self.progress },
    })
    // Render only while any of the section is on screen.
    ScrollTrigger.create({
      trigger: root.current, start: "top bottom", end: "bottom top",
      onToggle: (self) => setOnScreen(self.isActive),
    })
  }, { scope: root, dependencies: [ribbon], revertOnUpdate: true })

  /** The 64px "View" cursor follows the pointer over a card. No React state:
   *  this runs on every pointer move. */
  const onHover = (hit: { slug: string; x: number; y: number } | null) => {
    const el = cursor.current, box = stage.current
    if (!el || !box) return
    el.dataset.on = hit ? "true" : "false"
    box.style.cursor = hit ? "none" : ""
    if (hit) el.style.transform = `translate3d(${hit.x - 32}px, ${hit.y - 32}px, 0)`
  }

  const current = list[focus]
  const count = t("count", { current: pad(focus + 1), total: pad(list.length) })

  return (
    <Section id="work" ref={root} data-ribbon={ribbon === "pending" ? undefined : ribbon} aria-labelledby={titleId}>
      <Stage ref={stage} data-ready={ready || undefined}>
        {ribbon === "on" && (
          <Head>
            <Title id={titleId}>{t("label")}</Title>
            <Count aria-hidden><span dir="ltr">{count}</span> · <span dir="auto">{current.copy.title}</span></Count>
          </Head>
        )}
        {ribbon === "on" && introOver && wanted && (
          <Ribbon
            cards={cards}
            progress={progress}
            live={onScreen && !overlay}
            mirror={locale === "ar"}
            onFocus={setFocus}
            onHover={onHover}
            onOpen={openProject}
            onReady={() => setReady(true)}
          />
        )}
        {ribbon === "on" && <Loader aria-hidden />}
      </Stage>

      {/* The real links: the whole section without the ribbon, a visually
          hidden twin of it beside one (shown again when it takes focus). */}
      <Fallback>
        {ribbon !== "on" && <ListTitle id={titleId}>{t("label")}</ListTitle>}
        <RibbonFallback projects={list} images={ribbon !== "on"} />
      </Fallback>

      {/* left/top inline: the Arabic style cache would flip them. */}
      <Cursor ref={cursor} data-on="false" style={{ left: 0, top: 0 }} aria-hidden>{t("view")}</Cursor>
      <ProjectOverlay projects={list} />
    </Section>
  )
}

const pad = (n: number) => String(n).padStart(2, "0")

// The same request TextureLoader makes (crossOrigin included), so its image
// comes out of the browser's cache.
let atlasRequested = false
function prefetchAtlas() {
  if (atlasRequested) return
  atlasRequested = true
  const img = new Image()
  img.crossOrigin = "anonymous"
  img.fetchPriority = "low"
  img.src = atlas.src
}

// WebGL and motion allowed, at any width.
const QUERIES = ["(prefers-reduced-motion: reduce)"] as const
let webgl: boolean | null = null
function hasWebGL() {
  if (webgl === null) {
    try {
      const c = document.createElement("canvas")
      webgl = !!(c.getContext("webgl2") || c.getContext("webgl"))
    } catch { webgl = false }
  }
  return webgl
}
const support = (): "on" | "off" => !matchMedia(QUERIES[0]).matches && hasWebGL() ? "on" : "off"
function subscribeSupport(cb: () => void) {
  const mqs = QUERIES.map((q) => matchMedia(q))
  mqs.forEach((m) => m.addEventListener("change", cb))
  return () => mqs.forEach((m) => m.removeEventListener("change", cb))
}
const subscribeIntro = (cb: () => void) => onIntroDone(cb)

// A desktop fetches the ribbon right after the intro, a phone on its first
// scroll.
let scrolled = false
const isWanted = () => scrolled || matchMedia("(min-width: 768px)").matches
function subscribeScrolled(cb: () => void) {
  if (scrolled) return () => {}
  const on = () => { scrolled = true; cb() }
  addEventListener("scroll", on, { once: true, passive: true })
  return () => removeEventListener("scroll", on)
}

const Section = styled("section")({
  position: "relative", borderTop: `1px solid ${tone("line")}`,
})

const Stage = styled("div")({
  display: "none", position: "relative", height: "100vh", overflow: "hidden", background: tone("bg"),
  "@media (prefers-reduced-motion: no-preference)": { ".js &": { display: "block" } },
  '.js [data-ribbon="off"] &': { display: "none" },
  // The canvas fades in once its screenshots are on the GPU.
  "& canvas": { opacity: 0, transition: "opacity 600ms ease" },
  "&[data-ready] canvas": { opacity: 1 },
})

const sweep = keyframes({
  from: { transform: "translateX(-100%)" },
  to: { transform: "translateX(100%)" },
})

// A hairline with a light running along it while the ribbon loads. Physical
// translate only: the RTL cache leaves transforms alone, and either direction
// reads as loading.
const Loader = styled("div")({
  position: "absolute", top: "50%", left: "50%", width: 120, height: 1, marginLeft: -60,
  overflow: "hidden", background: tone("line"), pointerEvents: "none",
  transition: "opacity 400ms ease",
  "&::after": {
    content: '""', position: "absolute", inset: 0, background: tone("inkSubtle"),
    animation: `${sweep} 1.2s ease-in-out infinite`,
  },
  "[data-ready] > &": { opacity: 0 },
})

// On a plate: the spiral's cards sweep under this corner, and grey text over
// a light screenshot would vanish.
const Head = styled("div")({
  position: "absolute", zIndex: 1, top: LAYOUT.nav.mobile + 16, insetInlineStart: LAYOUT.margin.mobile - 14,
  display: "flex", flexDirection: "column", gap: 6, pointerEvents: "none",
  padding: "10px 14px", background: tone("bg"), border: `1px solid ${tone("line")}`,
  [DESKTOP]: { top: LAYOUT.nav.desktop + 24, insetInlineStart: LAYOUT.margin.desktop - 14 },
})

const Title = styled("h2")({ ...TYPE.label, margin: 0, color: tone("inkSubtle") })

const Count = styled("p")({ ...TYPE.label, margin: 0, color: tone("ink") })

const Fallback = styled("div")({
  paddingInline: LAYOUT.margin.mobile, paddingBlock: "96px 128px",
  [DESKTOP]: { paddingInline: LAYOUT.margin.desktop },
  // Beside a running ribbon: in the page for assistive tech and the
  // keyboard, out of sight until it takes focus.
  "@media (prefers-reduced-motion: no-preference)": {
    '.js [data-ribbon]:not([data-ribbon="off"]) &:not(:focus-within), .js :not([data-ribbon]) > &:not(:focus-within)': {
      position: "absolute", width: 1, height: 1, padding: 0, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap",
    },
  },
})

const ListTitle = styled("h2")({ ...TYPE.label, margin: "0 0 32px", color: tone("inkSubtle") })

const Cursor = styled("div")({
  position: "fixed", zIndex: 60, width: 64, height: 64,
  borderRadius: "50%", background: tone("ink"), color: tone("bg"),
  display: "flex", alignItems: "center", justifyContent: "center",
  ...TYPE.label, fontSize: 10,
  pointerEvents: "none", opacity: 0, transition: "opacity 200ms",
  '&[data-on="true"]': { opacity: 1 },
  "@media (pointer: coarse)": { display: "none" },
})
