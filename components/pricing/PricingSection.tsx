"use client"
import { useId, useRef, useState } from "react"
import { styled } from "@mui/material/styles"
import { revealHidden, useScrollReveal } from "@/components/motion/useScrollReveal"
import type { Pricing } from "@/content/pricing"
import { DESKTOP, EASE, LAYOUT, TYPE, tone } from "@/theme/theme"

/** Services, what every build includes, care plans, process and FAQ (docs/brief.md, Pricing page). */
export function PricingSection({ data }: { data: Pricing }) {
  const root = useRef<HTMLElement>(null)
  const uid = useId()
  const [open, setOpen] = useState<number | null>(null)
  useScrollReveal(root)

  return (
    <Section ref={root}>
      <Header>
        <Label dir="auto">{data.label}</Label>
        <Title data-reveal="lines" dir="auto">{data.title}</Title>
        <Intro data-reveal="lines" dir="auto">{data.intro}</Intro>
      </Header>

      <Block data-reveal="block">
        {data.services.map((s) => (
          <ServiceRow key={s.id}>
            <ServiceTitle dir="auto">{s.title}</ServiceTitle>
            <ServiceBody dir="auto">{s.body}</ServiceBody>
            <ServicePrice>
              <Price dir="auto">{s.price}</Price>
              <Note dir="auto">{s.note}</Note>
            </ServicePrice>
          </ServiceRow>
        ))}
      </Block>

      <Block data-reveal="block">
        <Heading dir="auto">{data.included.label}</Heading>
        <Plain>
          {data.included.items.map((item) => <Item key={item} dir="auto">{item}</Item>)}
        </Plain>
        <Fine dir="auto">{data.included.note}</Fine>
      </Block>

      <Block data-reveal="block">
        <Sub dir="auto">{data.care.label}</Sub>
        <Intro dir="auto">{data.care.body}</Intro>
        <CareMeta>
          <Price dir="auto">{data.care.price}</Price>
          <Note dir="auto">{data.care.note}</Note>
        </CareMeta>
        <Plans>
          {data.care.plans.map((p) => (
            <Plan key={p.name}>
              <PlanName dir="auto">{p.name}</PlanName>
              <Note dir="auto">{p.price}</Note>
              <Plain>{p.items.map((item) => <Item key={item} dir="auto">{item}</Item>)}</Plain>
            </Plan>
          ))}
        </Plans>
      </Block>

      <Block data-reveal="block">
        <Sub dir="auto">{data.process.label}</Sub>
        <Steps>
          {data.process.steps.map((s, i) => (
            <Step key={s.title}>
              <Note>{String(i + 1).padStart(2, "0")}</Note>
              <StepTitle dir="auto">{s.title}</StepTitle>
              <StepBody dir="auto">{s.body}</StepBody>
            </Step>
          ))}
        </Steps>
      </Block>

      <Block data-reveal="block">
        <Sub dir="auto">{data.faq.label}</Sub>
        <div>
          {data.faq.items.map((qa, i) => {
            const isOpen = open === i
            const panel = `${uid}-p${i}`
            return (
              <Qa key={qa.q}>
                <Question
                  type="button" id={`${uid}-q${i}`} aria-expanded={isOpen} aria-controls={panel}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <span dir="auto">{qa.q}</span>
                  <Plus aria-hidden data-open={isOpen} />
                </Question>
                <Panel id={panel} role="region" aria-labelledby={`${uid}-q${i}`} data-open={isOpen} inert={!isOpen}>
                  <div><Answer dir="auto">{qa.a}</Answer></div>
                </Panel>
              </Qa>
            )
          })}
        </div>
      </Block>
    </Section>
  )
}

const Section = styled("section")({
  display: "flex", flexDirection: "column", gap: 64,
  paddingTop: LAYOUT.nav.mobile + 64, paddingBottom: 96, paddingInline: LAYOUT.margin.mobile,
  ...revealHidden,
  [DESKTOP]: { gap: 112, paddingTop: LAYOUT.nav.desktop + 64, paddingBottom: 128, paddingInline: LAYOUT.margin.desktop },
})

const Header = styled("header")({ display: "flex", flexDirection: "column", gap: 24 })
const Block = styled("div")({ display: "flex", flexDirection: "column", gap: 24 })

const Label = styled("p")({ ...TYPE.label, margin: 0, color: tone("inkSubtle") })
const Title = styled("h1")({ ...TYPE.h2, margin: 0 })
const Intro = styled("p")({ ...TYPE.lead, margin: 0, color: tone("ink"), maxWidth: LAYOUT.text })
const Heading = styled("h2")({ ...TYPE.label, margin: 0, color: tone("inkSubtle") })
const Sub = styled("h2")({ ...TYPE.h2, fontSize: "clamp(28px, 1.4vw + 20px, 40px)", margin: 0 })

const ServiceRow = styled("div")({
  display: "flex", flexDirection: "column", gap: 16, borderTop: `1px solid ${tone("line")}`, paddingBlock: 32,
  "&:last-of-type": { borderBottom: `1px solid ${tone("line")}` },
  [DESKTOP]: { display: "grid", gridTemplateColumns: "repeat(12, 1fr)", columnGap: LAYOUT.gutter, paddingBlock: 40 },
})
const ServiceTitle = styled("h2")({
  ...TYPE.h2, fontSize: "clamp(28px, 1.4vw + 20px, 40px)", margin: 0,
  [DESKTOP]: { gridColumn: "1 / 5" },
})
const ServiceBody = styled("p")({ ...TYPE.body, margin: 0, color: tone("inkMuted"), [DESKTOP]: { gridColumn: "5 / 10" } })
const ServicePrice = styled("div")({ display: "flex", flexDirection: "column", gap: 8, [DESKTOP]: { gridColumn: "10 / 13" } })
const Price = styled("p")({ ...TYPE.lead, margin: 0 })
const Note = styled("p")({ ...TYPE.label, margin: 0, color: tone("inkSubtle") })

const Plain = styled("ul")({ listStyle: "none", margin: 0, padding: 0 })
const Item = styled("li")({
  ...TYPE.body, paddingBlock: 16, borderTop: `1px solid ${tone("line")}`,
  "&:last-of-type": { borderBottom: `1px solid ${tone("line")}` },
})
const Fine = styled("p")({ ...TYPE.body, margin: 0, color: tone("inkSubtle"), maxWidth: LAYOUT.text })

const CareMeta = styled("div")({ display: "flex", flexDirection: "column", gap: 8 })
const Plans = styled("div")({
  display: "flex", flexDirection: "column", gap: 48, marginTop: 16,
  [DESKTOP]: {
    display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0,
    "& > *:first-of-type": { paddingInlineEnd: 48, borderInlineEnd: `1px solid ${tone("line")}` },
    "& > *:last-of-type": { paddingInlineStart: 48 },
  },
})
const Plan = styled("div")({ display: "flex", flexDirection: "column", gap: 8 })
const PlanName = styled("h3")({ ...TYPE.lead, margin: 0 })

const Steps = styled("ol")({
  listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "1fr", gap: 40,
  "@media (min-width: 600px)": { gridTemplateColumns: "1fr 1fr" },
  "@media (min-width: 1200px)": { gridTemplateColumns: "repeat(4, 1fr)", gap: LAYOUT.gutter },
})
const Step = styled("li")({ display: "flex", flexDirection: "column", gap: 12 })
const StepTitle = styled("h3")({ ...TYPE.lead, fontSize: 22, margin: 0 })
const StepBody = styled("p")({ ...TYPE.body, margin: 0, color: tone("inkMuted") })

const Qa = styled("div")({
  borderTop: `1px solid ${tone("line")}`,
  "&:last-of-type": { borderBottom: `1px solid ${tone("line")}` },
})
const Question = styled("button")({
  ...TYPE.body, width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24,
  paddingBlock: 20, textAlign: "left", [DESKTOP]: { fontSize: 18 },
  transition: `color 250ms ${EASE.hoverCss}`,
  "&:hover": { color: tone("accent") },
})
const Plus = styled("i")({
  position: "relative", flex: "none", width: 14, height: 14, transition: `transform 250ms ${EASE.hoverCss}`,
  "&::before, &::after": { content: '""', position: "absolute", background: "currentColor" },
  "&::before": { top: 6.5, left: 0, width: 14, height: 1 },
  "&::after": { left: 6.5, top: 0, width: 1, height: 14 },
  '&[data-open="true"]': { transform: "rotate(45deg)" },
})
const Panel = styled("div")({
  display: "grid", gridTemplateRows: "0fr", transition: `grid-template-rows 250ms ${EASE.hoverCss}`,
  "& > div": { overflow: "hidden", minHeight: 0 },
  '&[data-open="true"]': { gridTemplateRows: "1fr" },
})
const Answer = styled("p")({ ...TYPE.body, margin: 0, paddingBottom: 24, color: tone("inkMuted"), maxWidth: LAYOUT.text })
