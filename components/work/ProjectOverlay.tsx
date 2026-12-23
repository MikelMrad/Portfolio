"use client"
import { SeamLabel, seam } from "@/components/ui/seam"
import { useEffect, useId, useRef, type MouseEvent } from "react"
import { flushSync } from "react-dom"
import { styled } from "@mui/material/styles"
import gsap from "gsap"
import { useTranslations } from "next-intl"
import { nextOf, type Project } from "@/content/projects"
import { seamTransition } from "@/components/nav/seamNav"
import { lockScroll, scrollToTarget, unlockScroll } from "@/components/providers/SmoothScroll"
import { DESKTOP, EASE, LAYOUT, TYPE, tone } from "@/theme/theme"
import { CaseStudy } from "./CaseStudy"
import { closeProject, swapProject, useProjectParam } from "./projectParam"

/**
 * Where the work is actually read (docs/brief.md, Project overlay): a full-
 * screen surface panel that slides up over everything, holding the project's
 * CaseStudy. The URL becomes /work/<slug>, the project's own page, so sharing
 * or refreshing it opens that page, and the back button closes the panel. Close, Esc or back; focus is trapped inside and
 * returns to whatever opened it.
 *
 * It stays mounted and renders the last project it showed, so it can slide
 * away with it instead of going blank.
 */
export function ProjectOverlay({ projects }: { projects: Project[] }) {
  const t = useTranslations("work")
  const tNav = useTranslations("nav")
  const { current, last } = useProjectParam()
  const project = projects.find((p) => p.slug === (current ?? last)) ?? null
  const open = current !== null && project !== null
  const panel = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const next = project && nextOf(projects, project.slug)

  const goNext = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!next || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    seamTransition(() => {
      flushSync(() => swapProject(next.slug))
      panel.current?.scrollTo(0, 0)
      closeRef.current?.focus({ preventScroll: true })
    }, { morph: true })
  }

  // Closing may go through the browser's back, which settles on its own time:
  // glide once the page has its scroll back.
  const start = () => {
    closeProject()
    setTimeout(() => scrollToTarget("#contact"), 150)
  }

  useEffect(() => {
    const el = panel.current
    if (!el) return
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    if (open) {
      const trigger = document.activeElement as HTMLElement | null
      lockScroll()
      el.scrollTop = 0
      gsap.killTweensOf(el)
      gsap.set(el, { visibility: "visible" })
      if (reduce) gsap.fromTo(el, { autoAlpha: 0, yPercent: 0 }, { autoAlpha: 1, duration: 0.2 })
      else gsap.fromTo(el, { yPercent: 100, autoAlpha: 1 }, { yPercent: 0, duration: 0.6, ease: EASE.reveal })
      closeRef.current?.focus({ preventScroll: true })

      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") { e.preventDefault(); closeProject(); return }
        if (e.key !== "Tab") return
        const focusable = el.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
        const first = focusable[0], lastEl = focusable[focusable.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus() }
        else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus() }
      }
      window.addEventListener("keydown", onKey)
      return () => {
        window.removeEventListener("keydown", onKey)
        unlockScroll()
        trigger?.focus?.({ preventScroll: true })
      }
    }
    gsap.killTweensOf(el)
    if (reduce) gsap.to(el, { autoAlpha: 0, duration: 0.2 })
    else gsap.to(el, { yPercent: 100, duration: 0.6, ease: EASE.reveal, onComplete: () => { gsap.set(el, { visibility: "hidden" }) } })
  }, [open])

  return (
    <Panel
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-hidden={!open}
      inert={!open}
      data-lenis-prevent
    >
      {project && next && (
        <>
          <Bar>
            <Label dir="auto">{`${project.copy.category} · ${project.copy.year}`.replaceAll(" · ", "\u00a0· ")}</Label>
            <Close ref={closeRef} type="button" onClick={closeProject}>{t("close")}</Close>
          </Bar>

          <CaseStudy project={project} next={next} as="h2" titleId={titleId} onNext={goNext}>
            <End><Start type="button" onClick={start}><SeamLabel>{tNav("start")}</SeamLabel></Start></End>
          </CaseStudy>
        </>
      )}
    </Panel>
  )
}

const Panel = styled("div")({
  position: "fixed", inset: 0, zIndex: 80, overflowY: "auto", overscrollBehavior: "contain",
  background: tone("surface"), color: tone("ink"),
  // Hidden until opened. No starting transform here: GSAP reads one back as a
  // pixel offset and would add its yPercent on top of it.
  visibility: "hidden",
})

const Bar = styled("div")({
  position: "sticky", top: 0, zIndex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24,
  height: LAYOUT.nav.mobile, paddingInline: LAYOUT.margin.mobile,
  background: tone("surface"), borderBottom: `1px solid ${tone("line")}`,
  [DESKTOP]: { height: LAYOUT.nav.desktop, paddingInline: LAYOUT.margin.desktop },
})

const Label = styled("p")({ ...TYPE.label, margin: 0, color: tone("inkSubtle") })

const Close = styled("button")({
  ...TYPE.label, minHeight: 44, display: "inline-flex", alignItems: "center",
  transition: `color 250ms ${EASE.hoverCss}`,
  "&:hover": { color: tone("accent") },
})

const End = styled("div")({ display: "flex", justifyContent: "center", paddingBlock: 48 })
const Start = styled("button")({
  ...TYPE.label, minHeight: 48, paddingInline: 28, display: "inline-flex", alignItems: "center",
  ...seam("fill"),
})
