"use client"
import { Decode } from "@/components/ui/Decode"
import { SeamLabel, seam } from "@/components/ui/seam"
import { flushSync } from "react-dom"
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react"
import { styled, useColorScheme } from "@mui/material/styles"
import { useLocale, useTranslations } from "next-intl"
import { Link, usePathname } from "@/i18n/navigation"
import { PageLink } from "./PageLink"
import { seamTransition } from "./seamNav"
import { Monoline } from "@/components/logo/Monoline"
import { lockScroll, scrollToTarget, unlockScroll } from "@/components/providers/SmoothScroll"
import { DESKTOP, EASE, LAYOUT, SHORT, TONES, TYPE, tone } from "@/theme/theme"

/**
 * The same nav on every page: Work, Pricing, Stack, Start a project, then the
 * language and theme toggles. Below 768px it collapses to the logo and a Menu
 * label that opens a full-screen sheet.
 *
 * Work and Start a project are anchors on the landing. Clicked there they glide
 * (through Lenis when it runs); from another page they navigate to /#work or
 * /#contact like any link.
 */
export function Nav() {
  const t = useTranslations("nav")
  const scrolled = useSyncExternalStore(subscribeScroll, () => window.scrollY > 8, () => false)
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const sheet = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    lockScroll()
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { 
      if (e.key === "Escape") setOpen(false)
      if (e.key !== "Tab") return
      // Focus stays in the sheet while it covers the page.
      const all = sheet.current?.querySelectorAll<HTMLElement>("a[href], button")
      if (!all?.length) return
      const first = all[0], last = all[all.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    window.addEventListener("keydown", onKey)
    const menu = menuRef.current
    return () => {
      window.removeEventListener("keydown", onKey)
      unlockScroll()
      menu?.focus()
    }
  }, [open])

  const close = () => setOpen(false)

  return (
    <>
      <Skip href="#main">{t("skip")}</Skip>
      <Bar data-scrolled={scrolled}>
        <NavPage href="/" variant="home" aria-label={t("home")}>
          <Monoline size={28} strokeWidth={5} />
        </NavPage>

        <Links aria-label={t("label")}>
          <HashLink hash="work"><Decode>{t("work")}</Decode></HashLink>
          <NavPage href="/pricing"><Decode>{t("pricing")}</Decode></NavPage>
          <NavPage href="/stack"><Decode>{t("stack")}</Decode></NavPage>
          <HashLink hash="contact" variant="cta"><SeamLabel>{t("start")}</SeamLabel></HashLink>
          <Sep aria-hidden />
          <LangToggle />
          <ThemeToggle />
        </Links>

        <MenuButton ref={menuRef} type="button" aria-expanded={open} aria-controls="mm-menu" onClick={() => setOpen(true)}>
          {t("menu")}
        </MenuButton>
      </Bar>

      {open && (
        <Sheet ref={sheet} id="mm-menu" role="dialog" aria-modal="true" aria-label={t("label")}>
          <SheetTop>
            <NavPage href="/" variant="home" aria-label={t("home")} onNavigate={close}>
              <Monoline size={28} strokeWidth={5} />
            </NavPage>
            <MenuButton ref={closeRef} type="button" onClick={close} style={{ display: "inline-flex" }}>
              {t("close")}
            </MenuButton>
          </SheetTop>
          <SheetLinks aria-label={t("label")}>
            <HashLink hash="work" variant="big" onNavigate={close}>{t("work")}</HashLink>
            <NavPage href="/pricing" variant="big" onNavigate={close}>{t("pricing")}</NavPage>
            <NavPage href="/stack" variant="big" onNavigate={close}>{t("stack")}</NavPage>
          </SheetLinks>
          <HashLink hash="contact" variant="sheetCta" onNavigate={close}><SeamLabel>{t("start")}</SeamLabel></HashLink>
          <SheetFoot>
            <LangToggle />
            <ThemeToggle />
          </SheetFoot>
        </Sheet>
      )}
    </>
  )
}

function subscribeScroll(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true })
  return () => window.removeEventListener("scroll", cb)
}

/** The nav's page links, dressed: the bar's label or the sheet's big line. */
function NavPage({ variant = "item", onNavigate, ...rest }: { href: "/" | "/pricing" | "/stack"; children: ReactNode; variant?: "home" | "item" | "big"; onNavigate?: () => void; "aria-label"?: string }) {
  const As = { home: Home, item: Item, big: Big }[variant]
  return <As {...rest} onClick={onNavigate} />
}

/** A link to a landing section: glides when already on the landing. */
function HashLink({
  hash, children, variant = "item", onNavigate,
}: { hash: "work" | "contact"; children: ReactNode; variant?: "item" | "cta" | "big" | "sheetCta"; onNavigate?: () => void }) {
  const pathname = usePathname()
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onNavigate?.()
    if (pathname !== "/" || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    scrollToTarget(`#${hash}`)
    history.replaceState(null, "", `${location.pathname}#${hash}`)
  }
  const As = { item: HashItem, cta: Cta, big: HashBig, sheetCta: SheetCta }[variant]
  return <As href={{ pathname: "/", hash }} onClick={onClick}>{children}</As>
}

/** A full page load, not a client navigation: the Arabic site needs its own
 *  right-to-left style cache, fonts and direction from the first paint. */
function LangToggle() {
  const t = useTranslations("nav")
  const locale = useLocale()
  const pathname = usePathname()
  const other = locale === "en" ? "ar" : "en"
  const href = other === "ar" ? `/ar${pathname === "/" ? "" : pathname}` : pathname
  return (
    <ToggleLink href={href} hrefLang={other} aria-label={t("langAria")}>
      <span>{t("langName")}</span>
      <Dim aria-hidden> / <span lang={other}>{t("otherLang")}</span></Dim>
    </ToggleLink>
  )
}

function ThemeToggle() {
  const t = useTranslations("nav")
  // `mode` is undefined on the first render, matching the server's markup.
  const { mode, setMode } = useColorScheme()
  const light = mode === "light"
  const pathname = usePathname()

  // The browser's own bar follows the theme in use (a navigation resets it).
  useEffect(() => {
    if (mode !== "light" && mode !== "dark") return
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", TONES[mode].bg)
  }, [mode, pathname])

  // The new theme opens from the middle of the screen, like the intro's
  // curtains. A plain switch where that isn't supported or motion is reduced.
  const flip = () => seamTransition(() => {
    const next = light ? "dark" : "light"
    flushSync(() => setMode(next))
    document.documentElement.setAttribute("data-theme", next)
  })
  return (
    <Toggle type="button" onClick={flip} aria-label={t("themeAria")} aria-pressed={light}>
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
        <circle cx="6" cy="6" r="5.5" fill="none" stroke="currentColor" />
        <path d="M6 .5a5.5 5.5 0 0 0 0 11z" fill="currentColor" />
      </svg>
      <span>{light ? t("light") : t("dark")}</span>
    </Toggle>
  )
}

const hover = `color 250ms ${EASE.hoverCss}, background-color 250ms ${EASE.hoverCss}, border-color 250ms ${EASE.hoverCss}`

const Skip = styled("a")({
  ...TYPE.label,
  position: "fixed", top: 8, left: 8, zIndex: 200, padding: "10px 14px",
  background: tone("accent"), color: tone("onAccent"),
  transform: "translateY(-200%)",
  "&:focus-visible": { transform: "none" },
})

const Bar = styled("header")({
  position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
  height: LAYOUT.nav.mobile, paddingInline: LAYOUT.margin.mobile,
  display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24,
  borderBottom: "1px solid transparent",
  transition: `background-color 300ms ${EASE.hoverCss}, border-color 300ms ${EASE.hoverCss}`,
  '&[data-scrolled="true"]': { backgroundColor: tone("bg"), borderBottomColor: tone("line") },
  [DESKTOP]: { height: LAYOUT.nav.desktop, paddingInline: LAYOUT.margin.desktop },
  [SHORT]: { height: LAYOUT.nav.mobile },
})

const Home = styled(PageLink)({
  display: "flex", alignItems: "center", minHeight: 44, color: tone("ink"),
  transition: "opacity 300ms",
  // Hidden while the intro plays; it fades in as the curtains finish.
  '.js:not([data-intro="skip"]) &': { opacity: 0 },
})

const Links = styled("nav")({
  display: "none",
  [DESKTOP]: { display: "flex", alignItems: "center", gap: "clamp(12px, 5vw - 26px, 32px)", whiteSpace: "nowrap" },
})

const item = {
  ...TYPE.label,
  minHeight: 44, display: "inline-flex", alignItems: "center", color: tone("ink"),
  transition: hover,
  "&:hover": { color: tone("accent") },
  '&[aria-current="page"]': { color: tone("accent") },
}
const Item = styled(PageLink)(item)
const HashItem = styled(Link)(item)

const Cta = styled(Link)({
  ...item,
  minHeight: 44, paddingInline: 18,
  ...seam("outline"),
  // Item's hover colour would paint the label the colour of its ground.
  "&:hover": { color: tone("onAccent") },
})

const Sep = styled("span")({ width: 1, height: 14, background: tone("line") })

const toggle = {
  ...TYPE.label,
  minHeight: 44, display: "inline-flex", alignItems: "center", gap: 8, color: tone("ink"),
  transition: hover,
  "&:hover": { color: tone("accent") },
}
const Toggle = styled("button")(toggle)
const ToggleLink = styled("a")(toggle)

// The other language's name, in the system font: on an English page this is
// the only Arabic text, and it must not pull in the Arabic webfont.
const Dim = styled("span")({ color: tone("inkSubtle"), "& [lang]": { fontFamily: "system-ui, sans-serif", letterSpacing: 0, textTransform: "none" } })

const MenuButton = styled("button")({
  ...TYPE.label,
  minHeight: 44, display: "inline-flex", alignItems: "center", color: tone("ink"),
  [DESKTOP]: { display: "none" },
})

const EXPO = "cubic-bezier(0.87, 0, 0.13, 1)"

const Sheet = styled("div")({
  position: "fixed", inset: 0, zIndex: 60, background: tone("bg"),
  display: "flex", flexDirection: "column", gap: 40,
  paddingInline: LAYOUT.margin.mobile, paddingBottom: 32, overflowY: "auto", overscrollBehavior: "contain",
  [SHORT]: { gap: 20, paddingBottom: 12 },
  // Drops open like a blind; its links then rise one after the other.
  animation: `mm-blind 500ms ${EXPO} both`,
  "@keyframes mm-blind": { from: { clipPath: "inset(0 0 100% 0)" }, to: { clipPath: "inset(0 0 0 0)" } },
  [DESKTOP]: { display: "none" },
})

const SheetTop = styled("div")({
  height: LAYOUT.nav.mobile, flex: "none", display: "flex", alignItems: "center", justifyContent: "space-between",
})

const SheetLinks = styled("nav")({ display: "flex", flexDirection: "column", gap: 8, marginTop: 24,
  [SHORT]: { flexDirection: "row", justifyContent: "space-between", marginTop: 0 },
  "& > a": { animation: `mm-enter 500ms ${EASE.hoverCss} 260ms both` },
  "& > a:nth-of-type(2)": { animationDelay: "320ms" },
  "& > a:nth-of-type(3)": { animationDelay: "380ms" },
  "@keyframes mm-enter": { from: { opacity: 0, transform: "translate3d(0, 24px, 0)" }, to: { opacity: 1, transform: "none" } },
})

const Big = styled(PageLink)({
  ...TYPE.h2, fontSize: "clamp(48px, 14vw, 72px)", [SHORT]: { fontSize: 44 },
  color: tone("ink"),
  '&[aria-current="page"]': { color: tone("accent") },
})

const HashBig = styled(Link)({ ...TYPE.h2, fontSize: "clamp(48px, 14vw, 72px)", [SHORT]: { fontSize: 44 }, color: tone("ink") })

const SheetCta = styled(Link)({
  ...TYPE.label,
  minHeight: 48, display: "flex", alignItems: "center",
  ...seam("fill"),
})

const SheetFoot = styled("div")({
  marginTop: "auto", display: "flex", gap: 32, borderTop: `1px solid ${tone("line")}`, paddingTop: 16,
})
