"use client"
import { useRef } from "react"
import { styled } from "@mui/material/styles"
import { useTranslations } from "next-intl"
import { useStartProject } from "@/components/contact/useStartProject"
import { useScrollReveal } from "@/components/motion/useScrollReveal"
import { PageLink } from "@/components/nav/PageLink"
import type { Pricing } from "@/content/pricing"
import { DESKTOP, EASE, LAYOUT, TYPE, tone } from "@/theme/theme"

/**
 * The landing's offer, between the work and the invitation: what can be
 * bought, from how much, and what comes with it. The words are /pricing's
 * own (content/pricing.ts). A row leads to the form with that service picked.
 */
export function ServicesSection({ data }: { data: Pick<Pricing, "title" | "intro" | "services" | "included"> }) {
  const t = useTranslations("services")
  const root = useRef<HTMLElement>(null)
  const start = useStartProject()
  useScrollReveal(root)

  return (
    <Section id="services" ref={root}>
      <Head>
        <Title data-reveal="lines" dir="auto">{data.title}</Title>
        <Intro data-reveal="lines" dir="auto">{data.intro}</Intro>
      </Head>
      <Rows data-reveal="block">
        {data.services.map((s) => (
          <li key={s.id}>
            <Row href="#contact" onClick={start(s.id)}>
              <Name dir="auto">{s.title}</Name>
              <Body dir="auto">{s.body}</Body>
              <Price dir="auto">{s.price}</Price>
            </Row>
          </li>
        ))}
      </Rows>
      <Included data-reveal="block">
        {data.included.items.map((item) => <li key={item} dir="auto">{item}</li>)}
      </Included>
      <All href="/pricing">{t("all")}</All>
    </Section>
  )
}

const Section = styled("section")({
  minHeight: "100svh", display: "flex", flexDirection: "column", justifyContent: "center", gap: 48,
  paddingTop: LAYOUT.nav.mobile + 48, paddingBottom: 96, paddingInline: LAYOUT.margin.mobile,
  borderTop: `1px solid ${tone("line")}`,
  ".js & [data-reveal]": { visibility: "hidden" },
  [DESKTOP]: { gap: 56, paddingTop: LAYOUT.nav.desktop + 48, paddingBottom: 64, paddingInline: LAYOUT.margin.desktop },
})

const Head = styled("div")({
  display: "flex", flexDirection: "column", gap: 16,
  [DESKTOP]: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 48 },
})
const Title = styled("h2")({ ...TYPE.h2, margin: 0 })
const Intro = styled("p")({ ...TYPE.body, margin: 0, color: tone("inkMuted") })

const Rows = styled("ul")({
  listStyle: "none", margin: 0, padding: 0, borderBottom: `1px solid ${tone("line")}`,
  "& > li": { borderTop: `1px solid ${tone("line")}` },
})

const Name = styled("span")({
  ...TYPE.display, fontSize: "clamp(44px, 6.4vw, 104px)", lineHeight: 1.05,
  transition: `font-weight 300ms ${EASE.hoverCss}`,
  // Room for the letters to gain weight without pushing the price.
  [DESKTOP]: { gridColumn: "1 / 7" },
})
const Body = styled("span")({ ...TYPE.body, color: tone("inkMuted"), maxWidth: "40ch", [DESKTOP]: { gridColumn: "7 / 11", fontSize: 14 } })
const Price = styled("span")({ ...TYPE.lead, [DESKTOP]: { gridColumn: "11 / 13", fontSize: "clamp(18px, 1.5vw, 24px)", textAlign: "right" } })

// The row under the pointer gains weight, as the hero's name does.
const Row = styled("a")({
  display: "flex", flexDirection: "column", gap: 12, paddingBlock: 28,
  "&:hover > span:first-of-type, &:focus-visible > span:first-of-type": { fontWeight: 640 },
  [DESKTOP]: { display: "grid", gridTemplateColumns: "repeat(12, 1fr)", columnGap: LAYOUT.gutter, alignItems: "center", paddingBlock: 24 },
})

const Included = styled("ul")({
  ...TYPE.body, listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 12, color: tone("inkMuted"),
  [DESKTOP]: { gridTemplateColumns: "repeat(3, 1fr)", gap: LAYOUT.gutter },
})

const All = styled(PageLink)({
  ...TYPE.label, alignSelf: "flex-start", minHeight: 44, display: "inline-flex", alignItems: "center", borderBottom: `1px solid ${tone("ink")}`,
  transition: `color 250ms ${EASE.hoverCss}, border-color 250ms ${EASE.hoverCss}`,
  "&:hover": { color: tone("accent"), borderColor: tone("accent") },
})
