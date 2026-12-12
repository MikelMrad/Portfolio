/**
 * Every design token on the site (docs/brief.md, Visual system), and the MUI
 * theme built from them.
 *
 * Colours are MUI CSS variables under `palette.tone`, switched by
 * `html[data-theme]` (set before paint by InitColorSchemeScript). Read them in
 * styles with `tone("ink")`, which is just `var(--mm-palette-tone-ink)`, so the
 * same string works in styled(), inline styles and GSAP.
 */
import { createTheme } from "@mui/material/styles"

export type Tone = {
  bg: string
  surface: string
  line: string
  ink: string
  inkMuted: string
  inkSubtle: string
  accent: string
  onAccent: string
}

declare module "@mui/material/styles" {
  interface Palette { tone: Tone }
  interface PaletteOptions { tone?: Tone }
}

/** Dark is the default. Every text pair passes WCAG AA in both. */
export const TONES: Record<"dark" | "light", Tone> = {
  dark: {
    bg: "#0B0B0B", surface: "#131313", line: "#1E1E1E",
    ink: "#ECE7DF", inkMuted: "#B9B3AA", inkSubtle: "#8F8A82",
    accent: "#B79CFF", onAccent: "#0B0B0B",
  },
  light: {
    bg: "#ECE7DF", surface: "#E3DDD3", line: "#CFC8BC",
    // inkSubtle is #645F57, not the brief's #6B665E: that one is 4.22:1 on
    // `surface`, under AA. This is 4.69:1 there and 5.14:1 on `bg`.
    ink: "#0B0B0B", inkMuted: "#3A3733", inkSubtle: "#645F57",
    accent: "#5B3FC4", onAccent: "#ECE7DF",
  },
}

export const tone = (key: keyof Tone) => `var(--mm-palette-tone-${key})`

export const FONTS = {
  display: "var(--font-display), var(--font-arabic), system-ui, sans-serif",
  sans:    "var(--font-sans), var(--font-arabic), system-ui, sans-serif",
  mono:    "var(--font-mono), var(--font-arabic), ui-monospace, monospace",
} as const

/** 12 columns, 80px outer margin on a desktop, 24px on a phone, 24px gutter. */
export const LAYOUT = {
  margin: { mobile: 24, desktop: 80 },
  gutter: 24,
  columns: 12,
  text: "64ch",
  nav: { mobile: 64, desktop: 88 },
} as const

/** Desktop starts at 768: below it the ribbon falls back to a list. */
export const BREAKPOINTS = { xs: 0, sm: 600, md: 768, lg: 1200, xl: 1536 } as const
export const DESKTOP = `@media (min-width: ${BREAKPOINTS.md}px)`

export const EASE = {
  /** GSAP names, for timelines. */
  reveal: "expo.inOut",
  hover: "power2.out",
  /** power2.out as CSS, for hover transitions (200 to 300ms). */
  hoverCss: "cubic-bezier(0.33, 1, 0.68, 1)",
} as const

/**
 * Type styles. Arabic drops the tracking (it breaks joined letters) and the
 * uppercase, and loosens display leading so the dots don't clip.
 */
const arabic = (extra: object = {}) => ({ '[lang="ar"] &': { letterSpacing: 0, textTransform: "none", ...extra } })

export const TYPE = {
  display: {
    fontFamily: FONTS.display, fontWeight: 400, letterSpacing: "-0.045em", lineHeight: 0.88,
    fontSize: "clamp(64px, 11.7vw, 168px)",
    ...arabic({ lineHeight: 1.1 }),
  },
  h2: {
    fontFamily: FONTS.display, fontWeight: 400, letterSpacing: "-0.03em", lineHeight: 1.04,
    fontSize: "clamp(36px, 2.2vw + 26px, 56px)",
    ...arabic({ lineHeight: 1.3 }),
  },
  lead: {
    fontFamily: FONTS.display, fontWeight: 300, letterSpacing: "-0.01em", lineHeight: 1.2,
    fontSize: "clamp(22px, 0.9vw + 18px, 30px)",
    ...arabic({ lineHeight: 1.5 }),
  },
  body: {
    fontFamily: FONTS.sans, fontWeight: 400, lineHeight: 1.6,
    fontSize: 15, [DESKTOP]: { fontSize: 16 },
    ...arabic(),
  },
  label: {
    fontFamily: FONTS.mono, fontWeight: 400, letterSpacing: "0.1em", textTransform: "uppercase" as const,
    fontSize: 11, lineHeight: 1.6,
    ...arabic({ fontSize: 13 }),
  },
} as const

export function makeTheme(direction: "ltr" | "rtl") {
  return createTheme({
    direction,
    cssVariables: { colorSchemeSelector: "data-theme", cssVarPrefix: "mm" },
    colorSchemes: {
      dark: { palette: palette("dark") },
      light: { palette: palette("light") },
    },
    breakpoints: { values: BREAKPOINTS },
    spacing: 4,
    shape: { borderRadius: 0 },
    typography: { fontFamily: FONTS.sans },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: { WebkitTextSizeAdjust: "100%" },
          body: { background: tone("bg"), color: tone("ink"), ...TYPE.body, overflowX: "clip" },
          "::selection": { background: tone("accent"), color: tone("onAccent") },
          ":focus-visible": { outline: `1px solid ${tone("accent")}`, outlineOffset: 4 },
          "a": { color: "inherit", textDecoration: "none" },
          "button": { font: "inherit", color: "inherit", background: "none", border: 0, padding: 0, cursor: "pointer" },
          "img, svg, canvas": { display: "block", maxWidth: "100%" },
          "@media (prefers-reduced-motion: reduce)": {
            "*, *::before, *::after": { animationDuration: "0.01ms !important", transitionDuration: "200ms !important", scrollBehavior: "auto !important" },
          },
        },
      },
    },
  })
}

function palette(mode: "dark" | "light") {
  const t = TONES[mode]
  return {
    tone: t,
    background: { default: t.bg, paper: t.surface },
    text: { primary: t.ink, secondary: t.inkMuted, disabled: t.inkSubtle },
    divider: t.line,
    primary: { main: t.accent, contrastText: t.onAccent },
  }
}
