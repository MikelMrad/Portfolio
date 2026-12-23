import { ImageResponse } from "next/og"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { getTranslations } from "next-intl/server"
import { MONOLINE_POINTS } from "@/components/logo/Monoline"
import { routing } from "@/i18n/routing"
import { TONES } from "@/theme/theme"

/**
 * The link preview (docs/brief.md, SEO): the Monoline on `bg` with the name in
 * Funnel Display. One image per locale; it stays dark, like the site's
 * default. Fonts are TTFs in assets/fonts: the image renderer can't read the
 * WOFF2 files next/font serves.
 */
/** One image per locale, drawn at build time: no font reads at request time. */
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export const alt = "Mikel Mrad"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const { bg, ink, inkSubtle, accent } = TONES.dark

// The OG row of the brief's stroke table: 480px wide at 1.4. The viewBox is
// padded so the round caps aren't clipped.
const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 124 76" width="480" height="292">`
  + `<polyline points="${MONOLINE_POINTS}" fill="none" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/>`
  + `<circle cx="60" cy="64" r="2.2" fill="${accent}"/></svg>`

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  await params
  // English in both: the image renderer can't shape Arabic script.
  const t = await getTranslations({ locale: "en", namespace: "hero" })
  const [display, mono] = await Promise.all([
    readFile(join(process.cwd(), "assets/fonts/FunnelDisplay-Regular.ttf")),
    readFile(join(process.cwd(), "assets/fonts/FragmentMono-Regular.ttf")),
  ])

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <img src={`data:image/svg+xml;utf8,${encodeURIComponent(mark)}`} width={480} height={292} alt="" />
        <div style={{ marginTop: 44, fontFamily: "Funnel Display", fontSize: 96, letterSpacing: -4, lineHeight: 1, color: ink }}>
          Mikel Mrad
        </div>
        <div style={{ marginTop: 28, fontFamily: "Fragment Mono", fontSize: 20, letterSpacing: 2, textTransform: "uppercase", color: inkSubtle }}>
          {t("label")}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Funnel Display", data: display, style: "normal", weight: 400 },
        { name: "Fragment Mono", data: mono, style: "normal", weight: 400 },
      ],
    },
  )
}
