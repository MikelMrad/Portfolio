"use client"
import type { ReactNode } from "react"
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter"
import { ThemeProvider } from "@mui/material/styles"
import CssBaseline from "@mui/material/CssBaseline"
import rtlPlugin from "@mui/stylis-plugin-rtl"
import { prefixer } from "stylis"
import { makeTheme } from "@/theme/theme"

/** Arabic gets its own Emotion cache whose stylis pass flips every physical
 *  property, so one set of styles serves both directions. Switching language
 *  is a full page load (see Nav), so the cache never has to change in place. */
const RTL = { key: "muirtl", stylisPlugins: [prefixer, rtlPlugin] }
const LTR = { key: "mui" }

export function ThemeRegistry({ dir, children }: { dir: "ltr" | "rtl"; children: ReactNode }) {
  return (
    <AppRouterCacheProvider options={dir === "rtl" ? RTL : LTR}>
      <ThemeProvider theme={makeTheme(dir)} defaultMode="dark" modeStorageKey="mm-theme">
        <CssBaseline enableColorScheme />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  )
}
