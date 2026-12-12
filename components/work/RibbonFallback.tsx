"use client"
import Image from "next/image"
import { styled } from "@mui/material/styles"
import type { Project } from "@/content/projects"
import { DESKTOP, EASE, TYPE, tone } from "@/theme/theme"
import { openProject } from "./projectParam"

/**
 * The work as plain DOM: one row per project, each opening the same overlay as
 * the ribbon. It is the whole Work section on a phone, without WebGL and under
 * reduced motion, and before the 3D chunk arrives. Next to a running ribbon it
 * stays in the page, visually hidden, so screen readers and keyboard users
 * always have the real links (WorkSection shows it again on focus).
 */
export function RibbonFallback({ projects, images }: { projects: Project[]; images: boolean }) {
  return (
    <List>
      {projects.map((p, i) => (
        <li key={p.slug}>
          <Row type="button" onClick={() => openProject(p.slug)} data-project={p.slug}>
            {images && (
              <Shot>
                <Image src={p.cards[0].src} alt={p.cards[0].alt} fill sizes="(min-width: 768px) 45vw, 100vw" />
              </Shot>
            )}
            <Text>
              <Num>{String(i + 1).padStart(2, "0")}</Num>
              <Title dir="auto">{p.copy.title}</Title>
              <Meta dir="auto">{p.copy.category} · {p.copy.year}</Meta>
            </Text>
          </Row>
        </li>
      ))}
    </List>
  )
}

const List = styled("ol")({
  listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 48,
  [DESKTOP]: { gridTemplateColumns: "1fr 1fr", gap: "64px 24px" },
})

const Row = styled("button")({
  width: "100%", display: "flex", flexDirection: "column", gap: 16, textAlign: "left",
  "&:hover img": { transform: "scale(1.02)" },
  "&:hover h3": { color: tone("accent") },
})

const Shot = styled("span")({
  position: "relative", display: "block", width: "100%", aspectRatio: "16 / 10", overflow: "hidden",
  background: tone("surface"), border: `1px solid ${tone("line")}`,
  "& img": { objectFit: "cover", transition: `transform 600ms ${EASE.hoverCss}` },
})

const Text = styled("span")({ display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 16, rowGap: 4, alignItems: "baseline" })

const Num = styled("span")({ ...TYPE.label, color: tone("inkSubtle"), gridRow: "1 / 3" })

const Title = styled("h3")({
  ...TYPE.h2, fontSize: "clamp(28px, 1.4vw + 20px, 40px)", margin: 0,
  transition: `color 250ms ${EASE.hoverCss}`,
})

const Meta = styled("span")({ ...TYPE.label, color: tone("inkSubtle") })
