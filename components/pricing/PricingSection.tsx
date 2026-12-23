"use client"
import { useId, useRef, useState } from "react"
import { styled } from "@mui/material/styles"
import { useTranslations } from "next-intl"
import { useStartProject } from "@/components/contact/useStartProject"
import { useScrollReveal } from "@/components/motion/useScrollReveal"
import { Decode } from "@/components/ui/Decode"
import { Heading, Meta, PageSection, PageTitle, Split, SplitBody, SplitHead } from "@/components/ui/Split"
import type { Pricing } from "@/content/pricing"
import { DESKTOP, EASE, LAYOUT, TYPE, tone } from "@/theme/theme"

/** Services, what every build includes, care plans, process and FAQ (docs/brief.md, Pricing page). */
export function PricingSection({ data }: { data: Pricing }) {
  const t = useTranslations("nav")
  const root = useRef<HTMLElement>(null)
  const uid = useId()
  const [open, setOpen] = useState<number | null>(null)
  useScrollReveal(root)

  const start = useStartProject()

  return (
    <PageSection ref={root}>
      <div>
        <Header>
          <Meta dir="auto">{data.label}</Meta>
          <PageTitle data-reveal="lines" dir="auto">{data.title}</PageTitle>
          <Intro data-reveal="lines" dir="auto">{data.intro}</Intro>
        </Header>

        {data.services.map((s) => (
          <ServiceRow key={s.id} data-reveal="block">
            <ServiceTitle dir="auto">{s.title}</ServiceTitle>
            <ServiceBody dir="auto">{s.body}</ServiceBody>
            <ServicePrice>
              <Price dir="auto">{s.price}</Price>
              <Note dir="auto">{s.note}</Note>
              <Start href="#contact" onClick={start(s.id)} aria-label={`${t("start")}: ${s.title}`}><Decode>{t("start")}</Decode></Start>
            </ServicePrice>
          </ServiceRow>
        ))}
      </div>

      <Split data-reveal="block">
        <SplitHead><Heading dir="auto">{data.included.label}</Heading></SplitHead>
        <SplitBody>
          <Plain>{data.included.items.map((item) => <Big key={item} dir="auto">{item}</Big>)}</Plain>
          <Fine dir="auto">{data.included.note}</Fine>
        </SplitBody>
      </Split>

      <Split data-reveal="block">
        <SplitHead>
          <Heading dir="auto">{data.care.label}</Heading>
          <Fine dir="auto">{data.care.body}</Fine>
          <div>
            <Price dir="auto">{data.care.price}</Price>
            <Note dir="auto">{data.care.note}</Note>
          </div>
        </SplitHead>
        <SplitBody>
          <Plans>
            {data.care.plans.map((p) => (
              <Plan key={p.name}>
                <PlanName dir="ltr">{p.name}</PlanName>
                <Price dir="auto">{p.price}</Price>
                <PlanItems>{p.items.map((item) => <Item key={item} dir="auto">{item}</Item>)}</PlanItems>
              </Plan>
            ))}
          </Plans>
        </SplitBody>
      </Split>

      <Process data-reveal="block">
        <Heading dir="auto">{data.process.label}</Heading>
        <Steps>
          {data.process.steps.map((s, i) => (
            <Step key={s.title}>
              <Note>{String(i + 1).padStart(2, "0")}</Note>
              <StepTitle dir="auto">{s.title}</StepTitle>
              <StepBody dir="auto">{s.body}</StepBody>
            </Step>
          ))}
        </Steps>
      </Process>

      <Split data-reveal="block">
        <SplitHead><Heading dir="auto">{data.faq.label}</Heading></SplitHead>
        <SplitBody>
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
        </SplitBody>
      </Split>
    </PageSection>
  )
}

const Header = styled("header")({
  display: "flex", flexDirection: "column", gap: 24, paddingBottom: 64,
  [DESKTOP]: { paddingBottom: 112 },
})
const Intro = styled("p")({ ...TYPE.lead, margin: 0, color: tone("inkMuted"), maxWidth: LAYOUT.text })

const ServiceRow = styled("div")({
  display: "flex", flexDirection: "column", gap: 16, borderTop: `1px solid ${tone("line")}`, paddingBlock: 32,
  "&:last-of-type": { borderBottom: `1px solid ${tone("line")}` },
  [DESKTOP]: { display: "grid", gridTemplateColumns: "repeat(12, 1fr)", columnGap: LAYOUT.gutter, paddingBlock: 48 },
})
const ServiceTitle = styled("h2")({ ...TYPE.h2, margin: 0, [DESKTOP]: { gridColumn: "1 / 5" } })
const ServiceBody = styled("p")({ ...TYPE.body, margin: 0, color: tone("inkMuted"), maxWidth: "46ch", [DESKTOP]: { gridColumn: "5 / 9" } })
const ServicePrice = styled("div")({
  display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8, [DESKTOP]: { gridColumn: "9 / 13" },
})
const Price = styled("p")({ ...TYPE.lead, margin: 0 })
const Note = styled(Meta)({ textWrap: "balance" })
const Start = styled("a")({
  ...TYPE.label, display: "inline-flex", alignItems: "center", minHeight: 44, marginTop: 8, borderBottom: `1px solid ${tone("ink")}`,
  transition: `color 250ms ${EASE.hoverCss}, border-color 250ms ${EASE.hoverCss}`,
  "&:hover": { color: tone("accent"), borderColor: tone("accent") },
})

const Plain = styled("ul")({ listStyle: "none", margin: 0, padding: 0 })
const Item = styled("li")({ ...TYPE.body, paddingBlock: 14, borderTop: `1px solid ${tone("line")}` })
const Big = styled("li")({
  ...TYPE.lead, paddingBlock: 24, borderTop: `1px solid ${tone("line")}`,
  "&:last-of-type": { borderBottom: `1px solid ${tone("line")}` },
})
const Fine = styled("p")({ ...TYPE.body, margin: 0, color: tone("inkMuted"), maxWidth: LAYOUT.text, "ul + &": { marginTop: 24 } })

const Plans = styled("div")({
  display: "grid", border: `1px solid ${tone("line")}`,
  "& > * + *": { borderTop: `1px solid ${tone("line")}` },
  [DESKTOP]: { gridTemplateColumns: "1fr 1fr", "& > * + *": { borderTop: 0, borderInlineStart: `1px solid ${tone("line")}` } },
})
const Plan = styled("div")({
  display: "flex", flexDirection: "column", gap: 8, padding: "28px 24px 12px",
  [DESKTOP]: { padding: "40px 32px 20px" },
})
// Care and Care+ stay Latin; flipped to the right in Arabic by the style cache.
const PlanName = styled("h3")({ ...TYPE.h2, margin: 0, textAlign: "left" })
const PlanItems = styled(Plain)({ marginTop: 24 })

const Process = styled("div")({ display: "flex", flexDirection: "column", gap: 40 })
const Steps = styled("ol")({
  listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "1fr", gap: 40,
  "@media (min-width: 600px)": { gridTemplateColumns: "1fr 1fr", gap: `48px ${LAYOUT.gutter}px` },
  "@media (min-width: 1200px)": { gridTemplateColumns: "repeat(4, 1fr)" },
})
const Step = styled("li")({ display: "flex", flexDirection: "column", gap: 12, borderTop: `1px solid ${tone("ink")}`, paddingTop: 16 })
const StepTitle = styled("h3")({ ...TYPE.lead, margin: 0, "@media (min-width: 1200px)": { marginTop: 40 } })
const StepBody = styled("p")({ ...TYPE.body, margin: 0, color: tone("inkMuted"), maxWidth: "34ch" })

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
