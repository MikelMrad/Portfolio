"use client"
import type { MouseEvent, ReactNode } from "react"
import Image from "next/image"
import { styled } from "@mui/material/styles"
import { useTranslations } from "next-intl"
import { SeamLabel, seam } from "@/components/ui/seam"
import { Split, SplitBody, SplitHead } from "@/components/ui/Split"
import type { Project } from "@/content/projects"
import { Link } from "@/i18n/navigation"
import { DESKTOP, EASE, LAYOUT, TYPE, tone } from "@/theme/theme"

type Props = {
  project: Project
  next: Project
  /** h1 on the project's own page, h2 in the panel over the landing. */
  as: "h1" | "h2"
  titleId?: string
  /** Take over the way to the next project; without it the link just works. */
  onNext: (e: MouseEvent<HTMLAnchorElement>) => void
  children?: ReactNode
}

/**
 * One project, told once for its two homes: its own page (/work/<slug>) and
 * the panel that slides over the ribbon. First what it is, for a client; then
 * the pictures; then how it is built, for whoever wants to know; then the
 * next one.
 */
export function CaseStudy({ project, next, as, titleId, onNext, children }: Props) {
  const t = useTranslations("work")
  const tStack = useTranslations("stack")
  const { copy, gallery } = project

  return (
    <Content key={project.slug}>
      <Title as={as} id={titleId}><span>{copy.title}</span></Title>

      <Write>
        <Facts>
          <Fact><dt>{t("role")}</dt><dd dir="auto">{copy.role}</dd></Fact>
          <Fact>
            <dt>{tStack("label")}</dt>
            <dd>{project.tags.map((tag) => <span key={tag} dir="ltr">{tag}</span>)}</dd>
          </Fact>
        </Facts>
        <Tell>
          <Intro dir="auto">{copy.intro}</Intro>
          {project.url && (
            <Live href={project.url} target="_blank" rel="noopener noreferrer"><SeamLabel>{`${t("visit")} ↗`}</SeamLabel></Live>
          )}
        </Tell>
      </Write>

      <Gallery aria-label={t("images")}>
        {gallery.map((shot, i) => {
          const wide = isWide(i, gallery.length)
          return (
            <Shot key={shot.src} data-wide={wide || undefined} data-case-shot={i === 0 || undefined}>
              <Image
                src={shot.src} alt={shot.alt} width={2560} height={1600} preload={i === 0 && as === "h1"}
                sizes={wide ? "(min-width: 768px) calc(100vw - 160px), 100vw" : "(min-width: 768px) calc(50vw - 92px), 100vw"}
              />
            </Shot>
          )
        })}
      </Gallery>

      <Built>
        <SplitHead><BuiltTitle as={as === "h1" ? "h2" : "h3"}>{t("built")}</BuiltTitle></SplitHead>
        <SplitBody>
          <Points>{copy.points.map((point) => <li key={point}>{point}</li>)}</Points>
        </SplitBody>
      </Built>

      <Next href={`/work/${next.slug}`} onClick={onNext}>
        <NextText>
          <NextLabel>{t("next")}</NextLabel>
          <NextTitle>{next.copy.title}</NextTitle>
        </NextText>
        <NextShot aria-hidden data-next-shot><Image src={next.cards[0].src} alt="" fill sizes="(min-width: 768px) 30vw, 50vw" /></NextShot>
      </Next>
      {children}
    </Content>
  )
}

/** The gallery's rhythm: the first image full width, then pairs; an image left
 *  without a partner goes full width too. */
const isWide = (i: number, total: number) => i === 0 || (i === total - 1 && i % 2 === 1)

const Content = styled("div")({
  paddingInline: LAYOUT.margin.mobile, paddingBlock: "48px 32px",
  [DESKTOP]: { paddingInline: LAYOUT.margin.desktop, paddingBlock: "72px 48px" },
})

const Title = styled("h2")({ ...TYPE.display, fontSize: "clamp(52px, 9vw, 144px)", margin: 0, paddingBottom: "0.2em", overflow: "hidden",
  "& > span": { display: "block", animation: "mm-rise 900ms cubic-bezier(0.16, 1, 0.3, 1) 200ms both" },
})

const Write = styled("div")({
  display: "flex", flexDirection: "column-reverse", gap: 40, paddingBlock: "24px 56px",
  [DESKTOP]: { display: "grid", gridTemplateColumns: "repeat(12, 1fr)", columnGap: LAYOUT.gutter, paddingBlock: "40px 72px" },
})

const Facts = styled("dl")({
  margin: 0, display: "flex", flexDirection: "column", gap: 24,
  [DESKTOP]: { gridColumn: "1 / 5", paddingInlineEnd: 24 },
})

const Fact = styled("div")({
  "& dt": { ...TYPE.label, color: tone("inkSubtle"), marginBottom: 6 },
  "& dd": { ...TYPE.body, margin: 0, display: "flex", flexWrap: "wrap", gap: "2px 16px" },
})

const Tell = styled("div")({ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 32, [DESKTOP]: { gridColumn: "5 / 13" } })

const Intro = styled("p")({ ...TYPE.lead, fontSize: "clamp(23px, 1.4vw + 17px, 38px)", margin: 0, maxWidth: "32em" })

const Live = styled("a")({
  ...TYPE.label, minHeight: 48, paddingInline: 28, display: "inline-flex", alignItems: "center",
  ...seam("outline"),
})

const Gallery = styled("section")({
  // Edge to edge on a phone: a desktop screenshot needs every pixel there.
  display: "grid", gap: 12, marginInline: -LAYOUT.margin.mobile,
  [DESKTOP]: { gridTemplateColumns: "1fr 1fr", gap: LAYOUT.gutter, marginInline: 0, "& > [data-wide]": { gridColumn: "1 / -1" } },
})

const Shot = styled("figure")({
  margin: 0, border: `1px solid ${tone("line")}`, borderInlineWidth: 0, [DESKTOP]: { borderInlineWidth: 1 },
  "& img": { width: "100%", height: "auto" },
  '[data-morph="to"] &[data-case-shot]': { viewTransitionName: "mm-shot" },
})

const Built = styled(Split)({ marginTop: 64, [DESKTOP]: { marginTop: 128 } })
const BuiltTitle = styled("h2")({ ...TYPE.h2, fontSize: "clamp(28px, 1.4vw + 20px, 40px)", margin: 0 })
const Points = styled("ul")({
  listStyle: "none", margin: 0, padding: 0, borderBottom: `1px solid ${tone("line")}`,
  "& li": { ...TYPE.body, color: tone("inkMuted"), paddingBlock: 20, borderTop: `1px solid ${tone("line")}` },
})

const Next = styled(Link)({
  display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24,
  marginTop: 64, paddingBlock: 32, borderTop: `1px solid ${tone("line")}`, borderBottom: `1px solid ${tone("line")}`,
  "& img": { objectFit: "cover", filter: "grayscale(1) brightness(0.7)", transition: `filter 300ms ${EASE.hoverCss}` },
  "&:hover img, &:focus-visible img": { filter: "none" },
  [DESKTOP]: { marginTop: 128, paddingBlock: 48 },
})

const NextText = styled("span")({ display: "flex", flexDirection: "column", gap: 12, minWidth: 0 })
const NextLabel = styled("span")({ ...TYPE.label, color: tone("inkSubtle") })
const NextTitle = styled("span")({ ...TYPE.display, fontSize: "clamp(36px, 6vw, 96px)", lineHeight: 1 })
const NextShot = styled("span")({
  position: "relative", flex: "none", width: "min(32%, 400px)", aspectRatio: "16 / 10", overflow: "hidden",
  '[data-morph="from"] &': { viewTransitionName: "mm-shot" },
})
