import type { Metadata, Viewport } from "next"
import { notFound } from "next/navigation"
import { hasLocale, NextIntlClientProvider } from "next-intl"
import { getTranslations, setRequestLocale } from "next-intl/server"
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript"
import { routing, dirOf } from "@/i18n/routing"
import { personJsonLd } from "@/i18n/seo"
import { fontVariables } from "@/theme/fonts"
import { TONES } from "@/theme/theme"
import { SITE } from "@/content/site"
import { BOOT_SCRIPT } from "@/components/intro/boot"
import { ThemeRegistry } from "@/components/providers/ThemeRegistry"
import { SmoothScroll } from "@/components/providers/SmoothScroll"
import { SeamArrival } from "@/components/nav/seamNav"
import { Nav } from "@/components/nav/Nav"

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export const viewport: Viewport = {
  // Dark whatever the system prefers, like the site itself; the nav's theme
  // toggle keeps it in step with the theme in use.
  themeColor: TONES.dark.bg,
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "meta" })
  return {
    metadataBase: new URL(SITE.url),
    title: t("title"),
    description: t("description"),
    applicationName: SITE.name,
    authors: [{ name: SITE.name, url: SITE.url }],
    // Each page sets its own preview tags (pageMeta in i18n/seo.ts).
  }
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const dir = dirOf(locale)
  const t = await getTranslations({ locale, namespace: "meta" })

  return (
    <html lang={locale} dir={dir} className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Before paint: html.js, and whether the intro is skipped. */}
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
      </head>
      <body>
        {/* Before paint: the saved theme on html[data-theme], dark by default. */}
        <InitColorSchemeScript attribute="data-theme" defaultMode="dark" modeStorageKey="mm-theme" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd(t("jobTitle")) }} />
        <NextIntlClientProvider>
          <ThemeRegistry dir={dir}>
            <SmoothScroll>
              <SeamArrival />
              <Nav />
              <main id="main">{children}</main>
            </SmoothScroll>
          </ThemeRegistry>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
