"use client"
import { Decode } from "@/components/ui/Decode"
import { SeamLabel, seam } from "@/components/ui/seam"
import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react"
import { styled, useColorScheme } from "@mui/material/styles"
import { useLocale, useTranslations } from "next-intl"
import { Link, usePathname } from "@/i18n/navigation"
import { Monoline } from "@/components/logo/Monoline"
import { lockScroll, scrollToTarget, unlockScroll } from "@/components/providers/SmoothScroll"
import { DESKTOP, EASE, LAYOUT, TYPE, tone } from "@/theme/theme"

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

  useEffect(() => {
    if (!open) return
    lockScroll()
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false) }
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
        <PageLink href="/" variant="home" aria-label={t("home")}>
          <Monoline size={28} strokeWidth={5} />
        </PageLink>

        <Links aria-label={t("label")}>
          <HashLink hash="work"><Decode>{t("work")}</Decode></HashLink>
          <PageLink href="/pricing"><Decode>{t("pricing")}</Decode></PageLink>
          <PageLink href="/stack"><Decode>{t("stack")}</Decode></PageLink>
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
        <Sheet id="mm-menu" role="dialog" aria-modal="true" aria-label={t("label")}>
          <SheetTop>
            <PageLink href="/" variant="home" aria-label={t("home")} onNavigate={close}>
              <Monoline size={28} strokeWidth={5} />
            </PageLink>
            <MenuButton ref={closeRef} type="button" onClick={close} style={{ display: "inline-flex" }}>
              {t("close")}
            </MenuButton>
          </SheetTop>
          <SheetLinks aria-label={t("label")}>
            <HashLink hash="work" variant="big" onNavigate={close}>{t("work")}</HashLink>
            <PageLink href="/pricing" variant="big" onNavigate={close}>{t("pricing")}</PageLink>
            <PageLink href="/stack" variant="big" onNavigate={close}>{t("stack")}</PageLink>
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

/** A link to a page: from another page it navigates (and lands at the top);
 *  on that page already it glides back to the top instead of doing nothing. */
function PageLink({
  href, children, variant = "item", onNavigate, ...rest
}: { href: "/" | "/pricing" | "/stack"; children: ReactNode; variant?: "home" | "item" | "big"; onNavigate?: () => void; "aria-label"?: string }) {
  const pathname = usePathname()
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onNavigate?.()
    if (pathname !== href || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    // Next frame: the menu sheet has closed by then and released the scroll.
    requestAnimationFrame(() => scrollToTarget(0))
    if (location.hash) history.replaceState(null, "", `${location.pathname}${location.search}`)
  }
  const As = { home: Home, item: Item, big: Big }[variant]
  return <As href={href} aria-current={pathname === href && href !== "/" ? "page" : undefined} onClick={onClick} {...rest}>{children}</As>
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
  const As = { item: Item, cta: Cta, big: Big, sheetCta: SheetCta }[variant]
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
  return (
    <Toggle type="button" onClick={() => setMode(light ? "dark" : "light")} aria-label={t("themeAria")} aria-pressed={light}>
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
})

const Home = styled(Link)({
  display: "flex", alignItems: "center", minHeight: 44, color: tone("ink"),
  transition: "opacity 300ms",
  // Hidden while the intro plays; it fades in as the curtains finish.
  '.js:not([data-intro="skip"]) &': { opacity: 0 },
})

const Links = styled("nav")({
  display: "none",
  [DESKTOP]: { display: "flex", alignItems: "center", gap: 32 },
})

const Item = styled(Link)({
  ...TYPE.label,
  minHeight: 44, display: "inline-flex", alignItems: "center", color: tone("ink"),
  transition: hover,
  "&:hover": { color: tone("accent") },
  '&[aria-current="page"]': { color: tone("accent") },
})

const Cta = styled(Item)({
  minHeight: 40, paddingInline: 18,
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

const Sheet = styled("div")({
  position: "fixed", inset: 0, zIndex: 60, background: tone("bg"),
  display: "flex", flexDirection: "column", gap: 40,
  paddingInline: LAYOUT.margin.mobile, paddingBottom: 32,
  [DESKTOP]: { display: "none" },
})

const SheetTop = styled("div")({
  height: LAYOUT.nav.mobile, display: "flex", alignItems: "center", justifyContent: "space-between",
})

const SheetLinks = styled("nav")({ display: "flex", flexDirection: "column", gap: 8, marginTop: 24 })

const Big = styled(Link)({
  ...TYPE.h2,
  color: tone("ink"),
  '&[aria-current="page"]': { color: tone("accent") },
})

const SheetCta = styled(Link)({
  ...TYPE.label,
  minHeight: 48, display: "flex", alignItems: "center",
  ...seam("fill"),
})

const SheetFoot = styled("div")({
  marginTop: "auto", display: "flex", gap: 32, borderTop: `1px solid ${tone("line")}`, paddingTop: 16,
})
