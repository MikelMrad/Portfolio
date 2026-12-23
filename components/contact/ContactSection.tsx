"use client"
import { Decode } from "@/components/ui/Decode"
import { useEffect, useRef, useState, type ReactNode } from "react"
import { styled } from "@mui/material/styles"
import gsap from "gsap"
import { useGSAP } from "@gsap/react"
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useTranslations } from "next-intl"
import { Monoline } from "@/components/logo/Monoline"
import { ContactForm } from "./ContactForm"
import { revealHidden, useScrollReveal } from "@/components/motion/useScrollReveal"
import { SITE } from "@/content/site"
import { DESKTOP, EASE, LAYOUT, TYPE, tone } from "@/theme/theme"

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin)

const time = () =>
  new Intl.DateTimeFormat("en-GB", { timeZone: SITE.timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date())

/** Shared closing section: the landing, /pricing and /stack all end here. */
export function ContactSection() {
  const t = useTranslations("contact")
  const root = useRef<HTMLElement>(null)
  const mark = useRef<HTMLDivElement>(null)
  const [copied, setCopied] = useState(false)
  const [now, setNow] = useState("")

  useScrollReveal(root)

  useGSAP(() => {
    const el = mark.current!
    const line = el.querySelector("polyline")
    const dot = el.querySelector("circle")
    if (!line || !dot) return
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduce) {
      gsap.set([line, dot], { autoAlpha: 0 })
      ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: () => { gsap.to([line, dot], { autoAlpha: 1, duration: 0.2 }) } })
      return
    }
    gsap.set(line, { drawSVG: "0%" })
    gsap.set(dot, { scale: 0, transformOrigin: "50% 50%" })
    ScrollTrigger.create({
      trigger: el, start: "top 85%", once: true,
      onEnter: () => {
        gsap.timeline()
          .to(line, { drawSVG: "100%", duration: 0.8, ease: EASE.reveal })
          .to(dot, { scale: 1, duration: 0.4, ease: EASE.hover }, "-=0.2")
      },
    })
  }, { scope: root })

  useEffect(() => {
    const tick = () => setNow(time())
    const first = setTimeout(tick, 0)
    const every = setInterval(tick, 60_000)
    return () => { clearTimeout(first); clearInterval(every) }
  }, [])

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(id)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const external = { target: "_blank", rel: "noopener noreferrer" } as const

  return (
    <Section id="contact" ref={root}>
      <Body>
        <Lead>
          <Mark ref={mark}><Monoline size={120} strokeWidth={1.4} /></Mark>
          <Label data-reveal="lines" dir="auto">{t("label")}</Label>
          <Headline data-reveal="lines" dir="auto">
            {t.rich("headline", { em: (c: ReactNode) => <Accent>{c}</Accent> })}
          </Headline>
          <Support data-reveal="lines" dir="auto">{t("support")}</Support>
        </Lead>

        <FormArea><ContactForm /></FormArea>

        <Reach>
          <EmailRow data-reveal="block">
            <Email href={`mailto:${SITE.email}`} dir="ltr">{SITE.email}</Email>
            <CopyButton type="button" onClick={copy} aria-label={t("copyAria")}>{copied ? t("copied") : t("copy")}</CopyButton>
            <Status aria-live="polite">{copied ? t("copied") : ""}</Status>
          </EmailRow>

          <Links data-reveal="block">
            <LinkItem href={SITE.whatsapp} {...external}><Decode>{t("whatsapp")}</Decode> <span dir="ltr">{SITE.phone}</span></LinkItem>
            <LinkItem href={SITE.github} {...external}><Decode>{t("github")}</Decode></LinkItem>
            <LinkItem href={SITE.linkedin} {...external}><Decode>{t("linkedin")}</Decode></LinkItem>
            <LinkItem href={SITE.cv} target="_blank" rel="noopener"><Decode>{t("cv")}</Decode></LinkItem>
          </Links>
        </Reach>
      </Body>

      <Foot>
        <span dir="auto">{t("rights")}</span>
        <span>
          {t("location")}
          {now && <>{" · "}<time dir="ltr" aria-label={t("localTime")}>{now}</time></>}
        </span>
      </Foot>
    </Section>
  )
}

const Section = styled("section")({
  minHeight: "100svh", display: "flex", flexDirection: "column",
  paddingTop: 64, paddingInline: LAYOUT.margin.mobile, paddingBottom: 24,
  borderTop: `1px solid ${tone("line")}`,
  ...revealHidden,
  [DESKTOP]: { paddingTop: LAYOUT.nav.desktop, paddingInline: LAYOUT.margin.desktop, paddingBottom: 32 },
})

// The invitation and the ways to reach me on one side, the form on the other,
// so the whole section reads on one screen. On a phone the form comes between.
const Body = styled("div")({
  flex: "1 1 auto", display: "grid", gap: 48, paddingBlock: 32,
  gridTemplateAreas: '"lead" "form" "reach"',
  [DESKTOP]: {
    gridTemplateColumns: "minmax(0, 7fr) minmax(0, 5fr)", gridTemplateRows: "auto 1fr", gap: "48px 64px", paddingBlock: "48px 64px",
    gridTemplateAreas: '"lead form" "reach form"', alignContent: "center",
  },
})

const Lead = styled("div")({ gridArea: "lead", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 24 })

const FormArea = styled("div")({ gridArea: "form", [DESKTOP]: { alignSelf: "end" } })

const Reach = styled("div")({ gridArea: "reach", display: "flex", flexDirection: "column", gap: 24, [DESKTOP]: { alignSelf: "end" } })

const Mark = styled("div")({ marginBottom: 16 })

const Label = styled("p")({ ...TYPE.label, margin: 0, color: tone("inkSubtle") })

const Headline = styled("h2")({
  ...TYPE.display, fontSize: "clamp(52px, 6.6vw, 112px)", lineHeight: 0.95, margin: 0, textWrap: "balance",
  '[lang="ar"] &': { lineHeight: 1.1 },
})

const Accent = styled("span")({ color: tone("accent") })

const Support = styled("p")({ ...TYPE.body, margin: 0, color: tone("inkMuted"), maxWidth: LAYOUT.text })

const EmailRow = styled("div")({ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "0 8px", [DESKTOP]: { columnGap: 20 } })

const underline = {
  position: "relative" as const,
  transition: `color 250ms ${EASE.hoverCss}`,
  "&::after": {
    content: '""', position: "absolute", insetInline: 0, bottom: 6, height: 1, background: tone("accent"),
    transform: "scaleX(0)", transformOrigin: "left", transition: `transform 250ms ${EASE.hoverCss}`,
  },
  "&:hover": { color: tone("accent") },
  "&:hover::after": { transform: "scaleX(1)" },
}

const Email = styled("a")({
  ...TYPE.lead, fontSize: "min(5vw, 22px)", paddingBlock: 8, minHeight: 44, [DESKTOP]: { fontSize: "clamp(22px, 1.6vw + 12px, 36px)" }, ...underline,
})

const CopyButton = styled("button")({ ...TYPE.label, minHeight: 44, minWidth: 44, textAlign: "start", color: tone("inkSubtle"), transition: `color 250ms ${EASE.hoverCss}`, "&:hover": { color: tone("accent") } })

// Announced, not shown: the button itself says Copied.
const Status = styled("span")({ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" })

const Links = styled("div")({ display: "flex", flexWrap: "wrap", gap: "0 32px" })

const LinkItem = styled("a")({ ...TYPE.label, display: "inline-flex", alignItems: "center", gap: "0.8em", minHeight: 44, ...underline })

const Foot = styled("div")({
  ...TYPE.label, color: tone("inkSubtle"), borderTop: `1px solid ${tone("line")}`, paddingTop: 16,
  display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8,
})
