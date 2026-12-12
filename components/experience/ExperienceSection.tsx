"use client"
import { Fragment, useId, useRef, useState } from "react"
import { styled } from "@mui/material/styles"
import { useTranslations } from "next-intl"
import { revealHidden, useScrollReveal } from "@/components/motion/useScrollReveal"
import type { Experience } from "@/content/experience"
import { DESKTOP, EASE, LAYOUT, TYPE, tone } from "@/theme/theme"

/** The Stack page: the York Press timeline on the left, the stack and education on the right. */
export function ExperienceSection({ data }: { data: Experience }) {
  const t = useTranslations("stack")
  const root = useRef<HTMLElement>(null)
  const uid = useId()
  const [open, setOpen] = useState<number | null>(0)
  useScrollReveal(root)

  return (
    <Section ref={root}>
      <Main>
        <Title data-reveal="lines">{t("experience")}</Title>
        <Employer dir="auto">{data.employer}</Employer>
        <Intro data-reveal="lines" dir="auto">{data.intro}</Intro>

        <Timeline data-reveal="block">
          {data.roles.map((role, i) => {
            const isOpen = open === i
            const panel = `${uid}-p${i}`
            return (
              <Entry key={`${role.dates}-${role.title}`}>
                {i === 0 && <Dot aria-hidden />}
                <Head
                  type="button" id={`${uid}-h${i}`} aria-expanded={isOpen} aria-controls={panel}
                  onClick={() => setOpen(isOpen ? null : i)}
                >
                  <Dates dir="auto">{role.dates}{i === 0 && <> · {t("current")}</>}</Dates>
                  <RoleTitle dir="auto">{role.title}</RoleTitle>
                </Head>
                <Panel id={panel} role="region" aria-labelledby={`${uid}-h${i}`} data-open={isOpen} inert={!isOpen}>
                  <div>
                    <Body>
                      <Dates dir="auto">{role.type}</Dates>
                      <Summary dir="auto">{role.summary}</Summary>
                      <Tags>
                        {role.tags.map((tag, n) => (
                          <Fragment key={tag}>
                            {n > 0 && <Sep aria-hidden>·</Sep>}
                            <span dir="ltr">{tag}</span>
                          </Fragment>
                        ))}
                      </Tags>
                    </Body>
                  </div>
                </Panel>
              </Entry>
            )
          })}
        </Timeline>
      </Main>

      <Aside data-reveal="block">
        <Sub>{t("stack")}</Sub>
        {data.stack.map((g) => (
          <Group key={g.label}>
            <Dates dir="auto">{g.label}</Dates>
            <Items>
              {g.items.map((item, n) => (
                <Fragment key={item}>
                  {n > 0 && <Sep aria-hidden>·</Sep>}
                  <span dir="ltr">{item}</span>
                </Fragment>
              ))}
            </Items>
          </Group>
        ))}
        <Group>
          <Dates>{t("education")}</Dates>
          <Edu dir="auto">{data.education}</Edu>
        </Group>
      </Aside>
    </Section>
  )
}

const Section = styled("section")({
  display: "flex", flexDirection: "column", gap: 64,
  paddingTop: LAYOUT.nav.mobile + 64, paddingBottom: 96, paddingInline: LAYOUT.margin.mobile,
  ...revealHidden,
  [DESKTOP]: {
    display: "grid", gridTemplateColumns: "repeat(12, 1fr)", columnGap: LAYOUT.gutter, alignItems: "start",
    paddingTop: LAYOUT.nav.desktop + 64, paddingBottom: 128, paddingInline: LAYOUT.margin.desktop,
  },
})

const Main = styled("div")({ display: "flex", flexDirection: "column", gap: 24, [DESKTOP]: { gridColumn: "1 / 8" } })
const Aside = styled("div")({ display: "flex", flexDirection: "column", gap: 32, [DESKTOP]: { gridColumn: "9 / 13" } })

const Title = styled("h1")({ ...TYPE.h2, margin: 0 })
const Employer = styled("p")({ ...TYPE.lead, margin: 0 })
const Intro = styled("p")({ ...TYPE.body, margin: 0, color: tone("inkMuted"), maxWidth: LAYOUT.text })
const Sub = styled("h2")({ ...TYPE.h2, fontSize: "clamp(28px, 1.4vw + 20px, 40px)", margin: 0 })

const Timeline = styled("div")({
  position: "relative", marginTop: 32, paddingInlineStart: 32, borderInlineStart: `1px solid ${tone("line")}`,
})
const Entry = styled("div")({ position: "relative", borderTop: `1px solid ${tone("line")}`, "&:first-of-type": { borderTop: 0 } })
const Dot = styled("i")({
  position: "absolute", insetInlineStart: -36, top: 28, width: 7, height: 7, borderRadius: "50%", background: tone("accent"),
})
const Head = styled("button")({
  width: "100%", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 6, paddingBlock: 20, textAlign: "left",
  transition: `color 250ms ${EASE.hoverCss}`,
  "&:hover": { color: tone("accent") },
})
const Dates = styled("span")({ ...TYPE.label, color: tone("inkSubtle") })
const RoleTitle = styled("span")({ ...TYPE.lead, fontSize: 22 })

const Panel = styled("div")({
  display: "grid", gridTemplateRows: "0fr", transition: `grid-template-rows 250ms ${EASE.hoverCss}`,
  "& > div": { overflow: "hidden", minHeight: 0 },
  '&[data-open="true"]': { gridTemplateRows: "1fr" },
})
const Body = styled("div")({ display: "flex", flexDirection: "column", gap: 12, paddingBottom: 24 })
const Summary = styled("p")({ ...TYPE.body, margin: 0, color: tone("inkMuted"), maxWidth: LAYOUT.text })
const Tags = styled("p")({ ...TYPE.label, margin: 0, display: "flex", flexWrap: "wrap", gap: "4px 10px" })
const Sep = styled("span")({ color: tone("inkSubtle") })

const Group = styled("div")({ display: "flex", flexDirection: "column", gap: 8 })
const Items = styled("p")({ ...TYPE.body, margin: 0, display: "flex", flexWrap: "wrap", gap: "2px 10px" })
const Edu = styled("p")({ ...TYPE.body, margin: 0 })
