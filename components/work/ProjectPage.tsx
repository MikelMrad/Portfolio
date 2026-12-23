"use client"
import type { MouseEvent } from "react"
import { styled } from "@mui/material/styles"
import { useTranslations } from "next-intl"
import { useSeamPush } from "@/components/nav/seamNav"
import { Decode } from "@/components/ui/Decode"
import type { Project } from "@/content/projects"
import { Link } from "@/i18n/navigation"
import { DESKTOP, EASE, LAYOUT, TYPE, tone } from "@/theme/theme"
import { CaseStudy } from "./CaseStudy"

/** A project's own page, /work/<slug>: the panel's content under the site's nav. */
export function ProjectPage({ project, next }: { project: Project; next: Project }) {
  const t = useTranslations("work")
  const push = useSeamPush()
  const onNext = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    push(`/work/${next.slug}`, { morph: true })
  }
  return (
    <article>
      <Top>
        <Label dir="auto">{`${project.copy.category} · ${project.copy.year}`.replaceAll(" · ", "\u00a0· ")}</Label>
        <All href={{ pathname: "/", hash: "work" }}><Decode>{t("all")}</Decode></All>
      </Top>
      <CaseStudy project={project} next={next} as="h1" onNext={onNext} />
    </article>
  )
}

const Top = styled("div")({
  display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24,
  paddingTop: LAYOUT.nav.mobile + 24, paddingInline: LAYOUT.margin.mobile,
  [DESKTOP]: { paddingTop: LAYOUT.nav.desktop + 24, paddingInline: LAYOUT.margin.desktop },
})
const Label = styled("p")({ ...TYPE.label, margin: 0, color: tone("inkSubtle") })
const All = styled(Link)({
  ...TYPE.label, flex: "none", minHeight: 44, display: "inline-flex", alignItems: "center",
  transition: `color 250ms ${EASE.hoverCss}`, "&:hover": { color: tone("accent") },
})
