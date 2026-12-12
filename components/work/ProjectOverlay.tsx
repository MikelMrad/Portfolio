"use client"
import { Fragment, useEffect, useId, useRef } from "react"
import Image from "next/image"
import { styled } from "@mui/material/styles"
import gsap from "gsap"
import { useTranslations } from "next-intl"
import type { Project } from "@/content/projects"
import { lockScroll, unlockScroll } from "@/components/providers/SmoothScroll"
import { DESKTOP, EASE, LAYOUT, TYPE, tone } from "@/theme/theme"
import { closeProject, useProjectParam } from "./projectParam"

/**
 * Where the work is actually read (docs/brief.md, Project overlay): a full-
 * screen surface panel that slides up over everything, with the write-up and
 * then every image. ?project=<slug> in the URL, so it can be shared and the
 * back button closes it. Close, Esc or back; focus is trapped inside and
 * returns to whatever opened it.
 *
 * It stays mounted and renders the last project it showed, so it can slide
 * away with it instead of going blank.
 */
export function ProjectOverlay({ projects }: { projects: Project[] }) {
  const t = useTranslations("work")
  const { current, last } = useProjectParam()
  const project = projects.find((p) => p.slug === (current ?? last)) ?? null
  const open = current !== null && project !== null
  const panel = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()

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
      {project && (
        <>
          <Bar>
            <Label dir="auto">{project.copy.category} · {project.copy.year}</Label>
            <Close ref={closeRef} type="button" onClick={closeProject}>{t("close")}</Close>
          </Bar>

          <Body>
            <Title id={titleId} dir="auto">{project.copy.title}</Title>
            <Role dir="auto"><Dim>{t("role")}</Dim> {project.copy.role}</Role>
            <Points>
              {project.copy.points.map((point) => <p key={point} dir="auto">{point}</p>)}
            </Points>
            <Tags>
              {project.tags.map((tag, n) => (
                <Fragment key={tag}>
                  {n > 0 && <Dim aria-hidden>·</Dim>}
                  <span dir="ltr">{tag}</span>
                </Fragment>
              ))}
            </Tags>
            {project.url && (
              <Live href={project.url} target="_blank" rel="noopener noreferrer">{t("visit")} ↗</Live>
            )}
          </Body>

          <Gallery aria-label={t("images")}>
            {project.gallery.map((shot) => (
              <Shot key={shot.src}>
                <Image src={shot.src} alt={shot.alt} width={2560} height={1600} sizes="(min-width: 768px) calc(100vw - 160px), 100vw" />
              </Shot>
            ))}
          </Gallery>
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

const Body = styled("div")({
  display: "flex", flexDirection: "column", gap: 24,
  paddingInline: LAYOUT.margin.mobile, paddingBlock: "48px 64px",
  [DESKTOP]: { paddingInline: LAYOUT.margin.desktop, paddingBlock: "80px 96px" },
})

const Title = styled("h2")({ ...TYPE.display, fontSize: "clamp(48px, 7vw, 112px)", margin: 0 })

const Role = styled("p")({ ...TYPE.label, margin: 0 })

const Dim = styled("span")({ color: tone("inkSubtle") })

const Points = styled("div")({
  display: "flex", flexDirection: "column", gap: 16, maxWidth: LAYOUT.text,
  "& p": { ...TYPE.body, margin: 0, color: tone("inkMuted") },
})

const Tags = styled("p")({ ...TYPE.label, margin: 0, display: "flex", flexWrap: "wrap", gap: "4px 10px" })

const Live = styled("a")({
  ...TYPE.label, alignSelf: "flex-start", minHeight: 44, display: "inline-flex", alignItems: "center",
  borderBottom: `1px solid ${tone("ink")}`,
  transition: `color 250ms ${EASE.hoverCss}, border-color 250ms ${EASE.hoverCss}`,
  "&:hover": { color: tone("accent"), borderColor: tone("accent") },
})

const Gallery = styled("section")({
  display: "flex", flexDirection: "column", gap: 24,
  paddingInline: LAYOUT.margin.mobile, paddingBottom: 64,
  [DESKTOP]: { paddingInline: LAYOUT.margin.desktop, paddingBottom: 96 },
})

const Shot = styled("figure")({
  margin: 0, border: `1px solid ${tone("line")}`,
  "& img": { width: "100%", height: "auto" },
})
