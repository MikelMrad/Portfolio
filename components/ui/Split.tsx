"use client"
import { styled } from "@mui/material/styles"
import { DESKTOP, LAYOUT, TYPE, tone } from "@/theme/theme"

/**
 * The inner pages' one grid (docs/brief.md, Layout): a heading in the first
 * four columns, its content in the other eight. Every block of /pricing and
 * /stack uses it, so everything on them hangs from the same two lines.
 */
export const Split = styled("div")({
  display: "flex", flexDirection: "column", gap: 24,
  [DESKTOP]: { display: "grid", gridTemplateColumns: "repeat(12, 1fr)", columnGap: LAYOUT.gutter, alignItems: "start" },
})

export const SplitHead = styled("div")({
  display: "flex", flexDirection: "column", gap: 16,
  [DESKTOP]: { gridColumn: "1 / 5", position: "sticky", top: LAYOUT.nav.desktop + 32, paddingInlineEnd: 24 },
})

export const SplitBody = styled("div")({ minWidth: 0, [DESKTOP]: { gridColumn: "5 / 13" } })

export const PageSection = styled("section")({
  display: "flex", flexDirection: "column", gap: 96,
  paddingTop: LAYOUT.nav.mobile + 64, paddingBottom: 96, paddingInline: LAYOUT.margin.mobile,
  ".js & [data-reveal]": { visibility: "hidden" },
  [DESKTOP]: { gap: 160, paddingTop: LAYOUT.nav.desktop + 96, paddingBottom: 160, paddingInline: LAYOUT.margin.desktop },
})

export const PageTitle = styled("h1")({ ...TYPE.title, margin: 0 })

export const Heading = styled("h2")({ ...TYPE.h2, fontSize: "clamp(28px, 1.4vw + 20px, 40px)", margin: 0 })

export const Meta = styled("p")({ ...TYPE.label, margin: 0, color: tone("inkSubtle") })
