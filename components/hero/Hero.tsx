"use client"
import { Decode } from "@/components/ui/Decode"
import { SeamLabel, seam } from "@/components/ui/seam"
import { useRef, type MouseEvent } from "react"
import { styled } from "@mui/material/styles"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { useTranslations } from "next-intl"
import { onHeroCue } from "@/components/intro/signal"
import { scrollToTarget } from "@/components/providers/SmoothScroll"
import { DESKTOP, EASE, LAYOUT, TYPE, tone } from "@/theme/theme"

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

/**
 * Full viewport, mostly empty: the name, one line of positioning, the status
 * and two actions (docs/brief.md, Hero).
 *
 * The name is never animated in. It is the page's largest element, so it is
 * painted on the first frame (under the intro's curtains) and the intro never
 * counts against LCP. Everything else masks in line by line on the intro's
 * cue at 1.7s, or straight away when the intro is skipped.
 */
export function Hero() {
  const t = useTranslations("hero")
  const root = useRef<HTMLElement>(null)

  useGSAP(() => {
    const scope = root.current!
    const reveal = gsap.utils.toArray<HTMLElement>("[data-hero-in]", scope)
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches

    // Split on the cue, not at mount: the intro holds for the fonts before it
    // gives the cue, so the line breaks measured here are the real ones.
    let splits: SplitText[] = []
    const stop = onHeroCue(() => {
      if (reduce) { gsap.to(reveal, { autoAlpha: 1, duration: 0.2 }); return }
      splits = reveal.filter((el) => el.dataset.heroIn === "lines").map((el) => SplitText.create(el, { type: "lines", mask: "lines" }))
      const lines = splits.flatMap((s) => s.lines)
      const blocks = reveal.filter((el) => el.dataset.heroIn === "block")
      // Only the split elements are switched on here; their masks hide the
      // lines. The blocks (status, buttons, scroll cue) stay hidden until
      // their own fade starts: switching them on here too made them flash
      // on, vanish at the start of their fade, and come back.
      gsap.set(reveal.filter((el) => el.dataset.heroIn === "lines"), { autoAlpha: 1 })
      gsap.timeline({ onComplete: () => splits.forEach((s) => s.revert()) })
        .fromTo(lines, { yPercent: 100 }, { yPercent: 0, duration: 0.8, ease: EASE.reveal, stagger: 0.06 }, 0)
        .fromTo(blocks, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: EASE.reveal, stagger: 0.06, immediateRender: true }, 0.2)
    })

    // Scrolling out, the name parts like the curtains: the first line leaves
    // by the start edge, the second by the end, while both drift up slower
    // than the page. Desktop only.
    const mm = gsap.matchMedia()
    mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
      const out = document.documentElement.dir === "rtl" ? 1 : -1
      gsap.utils.toArray<HTMLElement>("[data-hero-name] > span", scope).forEach((line, i) => {
        gsap.to(line, {
          x: () => (i ? -out : out) * innerWidth * 0.16, y: () => scope.offsetHeight * 0.1, ease: "none",
          scrollTrigger: { trigger: scope, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
        })
      })
    })

    // The name answers the pointer: Funnel Display is a variable font, and the
    // letters near a mouse gain weight. Fine pointers only, and the ticker
    // runs only until every letter has settled.
    mm.add("(pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const letters = gsap.utils.toArray<HTMLElement>("[data-letter]", scope)
      const weight = letters.map(() => REST)
      let x = 0, y = 0, near = false, running = false
      const tick = () => {
        // Read everything first, then write: one layout a frame.
        const boxes = letters.map((el) => el.getBoundingClientRect())
        let moving = false
        letters.forEach((el, i) => {
          const b = boxes[i]
          const d = Math.hypot(x - (b.left + b.width / 2), y - (b.top + b.height / 2)) / b.height
          const target = near ? Math.round(REST + (HEAVY - REST) * Math.exp(-d * d * 2.2)) : REST
          const next = weight[i] + (target - weight[i]) * 0.12
          weight[i] = Math.abs(target - next) < 0.5 ? target : next
          if (weight[i] !== target) moving = true
          el.style.fontWeight = weight[i] === REST ? "" : weight[i].toFixed(0)
        })
        if (!moving) { gsap.ticker.remove(tick); running = false }
      }
      const wake = () => { if (!running) { running = true; gsap.ticker.add(tick) } }
      const move = (e: PointerEvent) => { x = e.clientX; y = e.clientY; near = true; wake() }
      const leave = () => { near = false; wake() }
      scope.addEventListener("pointermove", move)
      scope.addEventListener("pointerleave", leave)
      return () => {
        scope.removeEventListener("pointermove", move)
        scope.removeEventListener("pointerleave", leave)
        gsap.ticker.remove(tick)
        letters.forEach((el) => { el.style.fontWeight = "" })
      }
    })

    return () => { stop(); splits.forEach((s) => s.revert()); mm.revert() }
  }, { scope: root })

  const glide = (hash: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    scrollToTarget(hash)
    history.replaceState(null, "", `${location.pathname}${hash}`)
  }

  return (
    <Section id="hero" ref={root}>
      <Spacer />
      <Row>
        <Name data-hero-name dir="ltr" aria-label={`${t("first")} ${t("last")}`}>
          <span aria-hidden><Letters>{t("first")}</Letters></span>
          <Indent aria-hidden><Letters>{t("last")}</Letters></Indent>
        </Name>

        <Meta>
          {/* dir="auto": until the Arabic copy exists, /ar shows these in
              English, and a right-to-left run would move their full stops. */}
          <Label data-hero-in="lines" dir="auto">{t("label").replaceAll(" · ", "\u00a0· ")}</Label>
          <Lead data-hero-in="lines" dir="auto">{t("line")}</Lead>
          <Support data-hero-in="lines" dir="auto">{t("support")}</Support>
          <Status data-hero-in="block"><Dot aria-hidden />{t("status")}</Status>
          <Ctas data-hero-in="block">
            <Primary href="#contact" onClick={glide("#contact")}><SeamLabel>{t("start")}</SeamLabel></Primary>
            <Secondary href="#work" onClick={glide("#work")}><Decode>{t("work")}</Decode></Secondary>
          </Ctas>
        </Meta>
      </Row>

      <Foot data-hero-in="block">
        <ScrollCue>{t("scroll")}<Tick aria-hidden /></ScrollCue>
      </Foot>
    </Section>
  )
}

/** The name's weight at rest, and right under the pointer. */
const REST = 400, HEAVY = 760

/** Inline spans, not blocks: the letters keep their kerning at rest. */
const Letters = ({ children }: { children: string }) => [...children].map((c, i) => <span key={i} data-letter>{c}</span>)

const Section = styled("section")({
  minHeight: "100svh", display: "flex", flexDirection: "column",
  // The name parts sideways as it leaves; it must not widen the page.
  overflowX: "clip",
  paddingTop: LAYOUT.nav.mobile, paddingBottom: 24, paddingInline: LAYOUT.margin.mobile,
  // Hidden until GSAP takes over; without JavaScript (no html.js) it is simply there.
  ".js & [data-hero-in]": { visibility: "hidden" },
  [DESKTOP]: { paddingTop: LAYOUT.nav.desktop, paddingBottom: 32, paddingInline: LAYOUT.margin.desktop },
})

const Spacer = styled("div")({ flex: "1 1 auto", minHeight: 48 })

const Row = styled("div")({
  display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: "48px 64px",
})

const Name = styled("h1")({
  ...TYPE.display,
  "@media (max-width: 767px)": { fontSize: "min(23vw, 128px)" },
  // The name stays Latin and keeps its line-height in Arabic too.
  '[lang="ar"] &': { lineHeight: 0.88, letterSpacing: "-0.045em" },
  flex: "999 1 560px", margin: 0, willChange: "transform",
  // Flipped to right by the Arabic style cache, like the indent below, so the
  // Latin name hugs the start edge and the composition mirrors.
  textAlign: "left",
  "& > span": { display: "block" },
})

const Indent = styled("span")({ paddingLeft: "0.9em" })

const Meta = styled("div")({
  flex: "1 1 360px", maxWidth: 440, display: "flex", flexDirection: "column", gap: 20, paddingBottom: 10,
})

const Label = styled("p")({ ...TYPE.label, margin: 0, color: tone("inkSubtle"), lineHeight: 1.8 })

const Lead = styled("p")({ ...TYPE.lead, margin: 0 })

const Support = styled("p")({ ...TYPE.body, margin: 0, color: tone("inkMuted"), fontSize: 15 })

const Status = styled("p")({ ...TYPE.label, margin: 0, display: "flex", alignItems: "center", gap: 10 })

const Dot = styled("i")({ width: 7, height: 7, borderRadius: "50%", background: tone("accent"), flex: "none" })

const Ctas = styled("div")({ display: "flex", alignItems: "center", gap: "12px 28px", flexWrap: "wrap", marginTop: 8 })

const Primary = styled("a")({
  ...TYPE.label,
  display: "inline-flex", alignItems: "center", minHeight: 48, paddingInline: 28,
  ...seam("fill"),
  "@media (max-width: 767px)": { flex: "1 1 100%" },
})

const Secondary = styled("a")({
  ...TYPE.label,
  display: "inline-flex", alignItems: "center", minHeight: 48, borderBottom: `1px solid ${tone("ink")}`,
  transition: `color 250ms ${EASE.hoverCss}, border-color 250ms ${EASE.hoverCss}`,
  "&:hover": { color: tone("accent"), borderColor: tone("accent") },
})

const Foot = styled("div")({
  marginTop: 40, borderTop: `1px solid ${tone("line")}`, paddingTop: 16,
  display: "flex", justifyContent: "flex-end", color: tone("inkSubtle"),
})

const ScrollCue = styled("span")({ ...TYPE.label, display: "flex", alignItems: "center", gap: 10 })

const Tick = styled("i")({ width: 1, height: 18, background: tone("accent") })
