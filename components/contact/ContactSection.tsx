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
        <Mark ref={mark}><Monoline size={120} strokeWidth={1.4} /></Mark>
        <Label data-reveal="lines" dir="auto">{t("label")}</Label>
        <Headline data-reveal="lines" dir="auto">
          {t.rich("headline", { em: (c: ReactNode) => <Accent>{c}</Accent> })}
        </Headline>
        <Support data-reveal="lines" dir="auto">{t("support")}</Support>

        <ContactForm />

        <EmailRow data-reveal="block">
          <Email href={`mailto:${SITE.email}`} dir="ltr">{SITE.email}</Email>
          <CopyButton type="button" onClick={copy} aria-label={t("copyAria")}>{t("copy")}</CopyButton>
          <Status aria-live="polite">{copied ? t("copied") : ""}</Status>
        </EmailRow>

        <Links data-reveal="block">
          <LinkItem href={SITE.whatsapp} {...external}><Decode>{t("whatsapp")}</Decode> <span dir="ltr">{SITE.phone}</span></LinkItem>
          <LinkItem href={SITE.github} {...external}><Decode>{t("github")}</Decode></LinkItem>
          <LinkItem href={SITE.linkedin} {...external}><Decode>{t("linkedin")}</Decode></LinkItem>
          <LinkItem href={SITE.cv} target="_blank" rel="noopener"><Decode>{t("cv")}</Decode></LinkItem>
        </Links>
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
  [DESKTOP]: { paddingInline: LAYOUT.margin.desktop, paddingBottom: 32 },
})

const Body = styled("div")({
  flex: "1 1 auto", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
  textAlign: "center", gap: 24, paddingBlock: 48,
})

const Mark = styled("div")({ marginBottom: 16 })

const Label = styled("p")({ ...TYPE.label, margin: 0, color: tone("inkSubtle") })

const Headline = styled("h2")({
  ...TYPE.display, fontSize: "clamp(44px, 7vw, 120px)", lineHeight: 0.95, margin: 0, textAlign: "center",
  '[lang="ar"] &': { lineHeight: 1.1 },
})

const Accent = styled("span")({ color: tone("accent") })

const Support = styled("p")({ ...TYPE.body, margin: 0, color: tone("inkMuted"), textAlign: "center", maxWidth: LAYOUT.text })

const EmailRow = styled("div")({
  display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "center", gap: "8px 20px", marginTop: 16,
})

const underline = {
  position: "relative" as const,
  transition: `color 250ms ${EASE.hoverCss}`,
  "&::after": {
    content: '""', position: "absolute", insetInline: 0, bottom: -2, height: 1, background: tone("accent"),
    transform: "scaleX(0)", transformOrigin: "left", transition: `transform 250ms ${EASE.hoverCss}`,
  },
  "&:hover": { color: tone("accent") },
  "&:hover::after": { transform: "scaleX(1)" },
}

const Email = styled("a")({
  ...TYPE.lead, fontSize: "clamp(24px, 2.4vw + 12px, 44px)", overflowWrap: "anywhere", ...underline,
})

const CopyButton = styled("button")({ ...TYPE.label, color: tone("inkSubtle"), transition: `color 250ms ${EASE.hoverCss}`, "&:hover": { color: tone("accent") } })

const Status = styled("span")({ ...TYPE.label, color: tone("inkSubtle"), minWidth: "8ch" })

const Links = styled("div")({ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "12px 32px", marginTop: 8 })

const LinkItem = styled("a")({ ...TYPE.label, display: "inline-flex", gap: "0.8em", paddingBlock: 6, ...underline })

const Foot = styled("div")({
  ...TYPE.label, color: tone("inkSubtle"), borderTop: `1px solid ${tone("line")}`, paddingTop: 16,
  display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 8,
})
