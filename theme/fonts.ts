import { Fragment_Mono, Funnel_Display, Funnel_Sans, IBM_Plex_Sans_Arabic } from "next/font/google"

export const display = Funnel_Display({ subsets: ["latin"], variable: "--font-display", display: "swap" })
export const sans = Funnel_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" })
export const mono = Fragment_Mono({ subsets: ["latin"], weight: "400", variable: "--font-mono", display: "swap" })

/**
 * Never preloaded: it sits behind the Latin fonts in every stack and its
 * unicode-range is Arabic only, so an English visitor never downloads it.
 */
export const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"], weight: ["300", "500"], variable: "--font-arabic", display: "swap", preload: false,
})

export const fontVariables = [display.variable, sans.variable, mono.variable, arabic.variable].join(" ")
