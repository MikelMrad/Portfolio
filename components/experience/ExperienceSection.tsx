"use client"
import { useId, useRef, useState } from "react"
import { styled } from "@mui/material/styles"
import { useTranslations } from "next-intl"
import { useScrollReveal } from "@/components/motion/useScrollReveal"
import { Heading, Meta, PageSection, PageTitle, Split, SplitBody, SplitHead } from "@/components/ui/Split"
import type { Experience } from "@/content/experience"
import { DESKTOP, EASE, LAYOUT, TYPE, tone } from "@/theme/theme"

/** The Stack page: the York Press timeline, then the stack and education, all on the Split grid. */
export function ExperienceSection({ data }: { data: Experience }) {
  const t = useTranslations("stack")
  const root = useRef<HTMLElement>(null)
  const uid = useId()
  const [open, setOpen] = useState<number | null>(0)
  useScrollReveal(root)

  return (
    <PageSection ref={root}>
      <Header>
        <PageTitle data-reveal="lines">{t("experience")}</PageTitle>
        <Split>
          <SplitHead><Employer dir="auto">{data.employer}</Employer></SplitHead>
          <SplitBody><Intro data-reveal="lines" dir="auto">{data.intro}</Intro></SplitBody>
        </Split>

        <Timeline data-reveal="block">
          {data.roles.map((role, i) => {
            const isOpen = open === i
            const panel = `${uid}-p${i}`
            return (
              <Entry key={`${role.dates}-${role.title}`}>
                <Head
                  type="button" id={`${uid}-h${i}`} aria-expanded={isOpen} aria-controls={panel}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <Dates>{i === 0 && <Dot aria-hidden />}<span dir="auto">{role.dates}{i === 0 && <> · {t("current")}</>}</span></Dates>
                  <RoleTitle dir="auto">{role.title}</RoleTitle>
                  <Plus aria-hidden data-open={isOpen} />
                </Head>
                <Panel id={panel} role="region" aria-labelledby={`${uid}-h${i}`} data-open={isOpen} inert={!isOpen}>
                  <div>
                    <Body>
                      <Dates dir="auto">{role.type}</Dates>
                      <Detail>
                        <Summary dir="auto">{role.summary}</Summary>
                        <Tags>{role.tags.map((tag) => <span key={tag} dir="ltr">{tag}</span>)}</Tags>
                      </Detail>
                    </Body>
                  </div>
                </Panel>
              </Entry>
            )
          })}
        </Timeline>
      </Header>

      <Split>
        <SplitHead><Heading data-reveal="lines">{t("stack")}</Heading></SplitHead>
        <SplitBody>
          {data.stack.map((g) => (
            <Group key={g.label} data-reveal="block">
              <Meta dir="auto">{g.label}</Meta>
              <Items>{g.items.map((item) => <li key={item} dir="ltr">{item}</li>)}</Items>
            </Group>
          ))}
        </SplitBody>
      </Split>

      <Split data-reveal="block">
        <SplitHead><Heading>{t("education")}</Heading></SplitHead>
        <SplitBody><Edu dir="auto">{data.education}</Edu></SplitBody>
      </Split>
    </PageSection>
  )
}

const Header = styled("div")({ display: "flex", flexDirection: "column", gap: 40, [DESKTOP]: { gap: 72 } })

const Employer = styled("p")({ ...TYPE.lead, margin: 0 })
const Intro = styled("p")({ ...TYPE.lead, margin: 0, color: tone("inkMuted"), maxWidth: "36ch" })

const row = {
  [DESKTOP]: { display: "grid", gridTemplateColumns: "repeat(12, 1fr)", columnGap: LAYOUT.gutter, alignItems: "baseline" },
}

const Timeline = styled("div")({ borderBottom: `1px solid ${tone("line")}` })
const Entry = styled("div")({ borderTop: `1px solid ${tone("line")}` })
const Dot = styled("i")({ flex: "none", width: 7, height: 7, borderRadius: "50%", background: tone("accent") })
const Head = styled("button")({
  position: "relative", width: "100%", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8,
  paddingBlock: 24, paddingInlineEnd: 40, textAlign: "left",
  transition: `color 250ms ${EASE.hoverCss}`,
  "&:hover": { color: tone("accent") },
  [DESKTOP]: { ...row[DESKTOP], paddingBlock: 32, paddingInlineEnd: 0 },
})
const Dates = styled("span")({
  ...TYPE.label, color: tone("inkSubtle"), display: "flex", alignItems: "center", gap: 10, [DESKTOP]: { gridColumn: "1 / 5" },
})
const RoleTitle = styled("span")({ ...TYPE.h2, fontSize: "clamp(26px, 1.4vw + 18px, 40px)", [DESKTOP]: { gridColumn: "5 / 12" } })
const Plus = styled("i")({
  position: "absolute", right: 0, top: "calc(50% - 7px)", width: 14, height: 14, transition: `transform 250ms ${EASE.hoverCss}`,
  "&::before, &::after": { content: '""', position: "absolute", background: "currentColor" },
  "&::before": { top: 6.5, left: 0, width: 14, height: 1 },
  "&::after": { left: 6.5, top: 0, width: 1, height: 14 },
  '&[data-open="true"]': { transform: "rotate(45deg)" },
})

const Panel = styled("div")({
  display: "grid", gridTemplateRows: "0fr", transition: `grid-template-rows 300ms ${EASE.hoverCss}`,
  "& > div": { overflow: "hidden", minHeight: 0 },
  '&[data-open="true"]': { gridTemplateRows: "1fr" },
})
const Body = styled("div")({ display: "flex", flexDirection: "column", gap: 12, paddingBottom: 32, [DESKTOP]: { ...row[DESKTOP], paddingBottom: 48 } })
const Detail = styled("div")({ display: "flex", flexDirection: "column", gap: 20, [DESKTOP]: { gridColumn: "5 / 12" } })
const Summary = styled("p")({ ...TYPE.body, margin: 0, color: tone("inkMuted"), maxWidth: LAYOUT.text })
const Tags = styled("p")({ ...TYPE.label, margin: 0, display: "flex", flexWrap: "wrap", gap: "4px 20px" })

const Group = styled("div")({
  display: "flex", flexDirection: "column", gap: 12, borderTop: `1px solid ${tone("line")}`, paddingBlock: 24,
  "&:last-of-type": { borderBottom: `1px solid ${tone("line")}` },
  [DESKTOP]: { display: "grid", gridTemplateColumns: "repeat(8, 1fr)", columnGap: LAYOUT.gutter, alignItems: "baseline", paddingBlock: 28, "& > p": { gridColumn: "1 / 4" } },
})
const Items = styled("ul")({
  ...TYPE.lead, listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", gap: "4px 24px", [DESKTOP]: { gridColumn: "4 / 9" },
})
const Edu = styled("p")({ ...TYPE.lead, margin: 0 })
