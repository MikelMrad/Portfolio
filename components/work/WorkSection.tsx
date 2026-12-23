"use client"
import dynamic from "next/dynamic"
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react"
import { styled } from "@mui/material/styles"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useLocale, useTranslations } from "next-intl"
import type { Locale } from "@/i18n/routing"
import type { Project } from "@/content/projects"
import { scrollToTarget } from "@/components/providers/SmoothScroll"
import { SeamLabel, seam } from "@/components/ui/seam"
import { isIntroDone, onIntroDone } from "@/components/intro/signal"
import { DESKTOP, LAYOUT, PHONE, SHORT, TYPE, tone } from "@/theme/theme"
import { ProjectOverlay } from "./ProjectOverlay"
import { RibbonFallback } from "./RibbonFallback"
import { SpiralLoader } from "./SpiralLoader"
import { chunkLoaded, loadAtlas } from "./loading"
import { projectStops } from "./spiral"
import { openProject, useProjectParam } from "./projectParam"
import type { RibbonCard } from "./Ribbon"

gsap.registerPlugin(useGSAP, ScrollTrigger)

// Three.js and R3F stay out of the initial bundle: this chunk is requested
// only once the intro is over, only where the ribbon will run, and on a phone
// only once the visitor scrolls (parsing it on a slow phone during the load
// would cost the page its speed score).
const Ribbon = dynamic(() => import("./Ribbon").then((m) => { chunkLoaded(); return m }), { ssr: false })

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
export function WorkSection({ projects: list }: { projects: Project[] }) {
  const locale = useLocale() as Locale
  const t = useTranslations("work")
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
  const index = useRef<HTMLDivElement>(null)
  const pin = useRef<ScrollTrigger | null>(null)
  const [stops] = useState(() => projectStops(cards))
  const titleId = useId()

  // Start the atlas (~470KB) when the intro ends, so it downloads beside the
  // 3D chunk instead of after it. Network only: nothing is parsed or decoded,
  // so the phone's load metrics are untouched.
  useEffect(() => {
    if (ribbon === "on" && introOver) void loadAtlas()
  }, [ribbon, introOver])

  useGSAP(() => {
    if (ribbon !== "on") return
    const fills = gsap.utils.toArray<HTMLElement>("[data-fill]", index.current)
    // Each project's own stretch of the scroll fills its line in the index.
    const fill = (p: number) => fills.forEach((el, i) => {
      const { from, to } = stops[i]
      el.style.transform = `scaleX(${gsap.utils.clamp(0, 1, (p - from) / (to - from))})`
    })
    pin.current = ScrollTrigger.create({
      trigger: stage.current, start: "top top", end: PIN, pin: true,
      onUpdate: (self) => { progress.current = self.progress; fill(self.progress) },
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

  /** Scroll to where a project comes to the front. */
  const goTo = (i: number) => {
    const st = pin.current
    if (st) scrollToTarget(st.start + stops[i].at * (st.end - st.start))
  }

  const current = list[focus]
  const count = t("count", { current: pad(focus + 1), total: pad(list.length) })

  return (
    <Section id="work" ref={root} data-ribbon={ribbon === "pending" ? undefined : ribbon} aria-labelledby={titleId}>
      <Stage ref={stage} data-ready={ready || undefined}>
        {ribbon === "on" && (
          <Head>
            <Title id={titleId}>{t("label")}</Title>
            <Count aria-hidden dir="ltr">{count}</Count>
          </Head>
        )}
        <View>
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
        {ribbon === "on" && <SpiralLoader cards={cards} progress={progress} mirror={locale === "ar"} live={onScreen} ready={ready} />}
        </View>
        {ribbon === "on" && (
          <>
            <Caption>
              {/* Keyed on the project: a new one rises into place. */}
              <Rise key={current.slug}>
                <CaptionTitle dir="auto"><span>{current.copy.title}</span></CaptionTitle>
                <CaptionMeta dir="auto"><span>{`${current.copy.category} · ${current.copy.year}`.replaceAll(" · ", "\u00a0· ")}</span></CaptionMeta>
              </Rise>
              <Open type="button" onClick={() => openProject(current.slug)} aria-label={t("open", { title: current.copy.title })}>
                <SeamLabel>{t("viewProject")}</SeamLabel>
              </Open>
            </Caption>
            <Index ref={index} role="group" aria-label={t("label")}>
              {list.map((p, i) => (
                <Stop key={p.slug} type="button" onClick={() => goTo(i)} aria-label={`${pad(i + 1)} ${p.copy.title}`} aria-current={i === focus || undefined}>
                  <i data-fill />
                  <span>{pad(i + 1)}</span>
                  <StopName dir="ltr">{p.copy.title}</StopName>
                </Stop>
              ))}
            </Index>
          </>
        )}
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

/** Height of the project index along the bottom of the stage. */
const INDEX = { mobile: 56, desktop: 64, short: 44 } as const

const pad = (n: number) => String(n).padStart(2, "0")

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

// svh: at 100vh a phone's address bar would cover the caption and the index.
const Stage = styled("div")({
  display: "none", position: "relative", height: ["100vh", "100svh"], overflow: "hidden", background: tone("bg"),
  "@media (prefers-reduced-motion: no-preference)": { ".js &": { display: "block" } },
  '.js [data-ribbon="off"] &': { display: "none" },
  // The canvas fades in once its screenshots are on the GPU.
  "& canvas": { opacity: 0, transition: "opacity 600ms ease" },
  "&[data-ready] canvas": { opacity: 1 },
})

// The 3D and its outlines. Moved up on a phone, so the front card sits in the
// middle of what the caption and the index leave free, not behind them.
const View = styled("div")({
  position: "absolute", inset: 0,
  [PHONE]: { top: -64, bottom: 64 },
  [SHORT]: { top: -28, bottom: 28 },
})

// On a plate: the spiral's cards sweep under this corner, and grey text over
// a light screenshot would vanish.
const Head = styled("div")({
  position: "absolute", zIndex: 1, top: LAYOUT.nav.mobile + 16, insetInlineStart: LAYOUT.margin.mobile - 14,
  display: "flex", flexDirection: "column", gap: 6, pointerEvents: "none",
  padding: "10px 14px", background: tone("bg"), border: `1px solid ${tone("line")}`,
  [DESKTOP]: { top: LAYOUT.nav.desktop + 24, insetInlineStart: LAYOUT.margin.desktop - 14 },
  // No room for it: the index below counts the projects too.
  [SHORT]: { display: "none" },
})

const Title = styled("h2")({ ...TYPE.label, margin: 0, color: tone("inkSubtle") })

const Count = styled("p")({ ...TYPE.label, margin: 0, color: tone("ink") })

// The project in front, in words, and a way in that doesn't depend on
// guessing that the cards can be clicked (a phone has no View cursor). On a
// plate like the counter's: the back of the spiral passes behind it.
const Caption = styled("div")({
  position: "absolute", zIndex: 1, bottom: INDEX.mobile + 16, insetInline: LAYOUT.margin.mobile - 14,
  padding: 14, background: tone("bg"), border: `1px solid ${tone("line")}`,
  display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 24, pointerEvents: "none",
  [DESKTOP]: { bottom: INDEX.desktop + 24, insetInlineStart: "auto", insetInlineEnd: LAYOUT.margin.desktop - 14, maxWidth: `calc(100% - ${2 * LAYOUT.margin.desktop - 28}px)`, gap: 48 },
  // Title and button on one line, the details under both.
  [PHONE]: { display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "center", gap: "8px 12px" },
  [SHORT]: { bottom: INDEX.short + 8, insetInlineStart: "auto", paddingBlock: 6, alignItems: "center" },
})

const Rise = styled("div")({
  display: "flex", flexDirection: "column", gap: 6, minWidth: 0,
  [PHONE]: { display: "contents", "& p + p": { gridColumn: "1 / -1", gridRow: 2 } },
  [SHORT]: { "& p + p": { display: "none" } },
  "& p": { overflow: "hidden" },
  "& p > span": { display: "block", animation: "mm-rise 600ms cubic-bezier(0.16, 1, 0.3, 1) both" },
  "& p + p > span": { animationDelay: "60ms" },
})

const CaptionTitle = styled("p")({ ...TYPE.h2, fontSize: "clamp(26px, 1.6vw + 18px, 44px)", margin: 0, paddingBottom: "0.08em",
  [PHONE]: { fontSize: "clamp(20px, 6.4vw, 28px)" },
  [SHORT]: { fontSize: 24 },
})

const CaptionMeta = styled("p")({ ...TYPE.label, margin: 0, color: tone("inkMuted") })

const Open = styled("button")({
  ...TYPE.label, flex: "none", minHeight: 48, paddingInline: 16, display: "inline-flex", alignItems: "center", pointerEvents: "auto",
  ...seam("outline"),
  [DESKTOP]: { paddingInline: 28 },
})

// The nav bar's twin along the bottom: every project, one click away, so
// nobody has to scroll through all seven to reach the last.
const Index = styled("div")({
  position: "absolute", zIndex: 1, bottom: 0, left: 0, right: 0, height: INDEX.mobile,
  paddingInline: LAYOUT.margin.mobile, background: tone("bg"),
  display: "grid", gridAutoFlow: "column", gridAutoColumns: "minmax(0, 1fr)", gap: 8,
  [DESKTOP]: { height: INDEX.desktop, paddingInline: LAYOUT.margin.desktop, gap: LAYOUT.gutter },
  [SHORT]: { height: INDEX.short },
})

const Stop = styled("button")({
  ...TYPE.label, position: "relative", display: "flex", alignItems: "center", gap: 10, minWidth: 0,
  color: tone("inkSubtle"), borderTop: `1px solid ${tone("line")}`, transition: "color 250ms",
  "& i": { position: "absolute", top: -1, left: 0, right: 0, height: 1, background: tone("ink"), transform: "scaleX(0)", transformOrigin: "left" },
  '&:hover, &[aria-current="true"]': { color: tone("ink") },
  "&:focus-visible": { outlineOffset: -4 },
})

const StopName = styled("span")({
  display: "none",
  "@media (min-width: 1200px)": { display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 12, letterSpacing: 0 },
})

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
