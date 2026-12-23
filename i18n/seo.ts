import type { Metadata } from "next"
import { SITE } from "@/content/site"
import type { Locale } from "./routing"

export type PagePath = "" | "/pricing" | "/stack" | `/work/${string}`

const urlOf = (locale: Locale, path: PagePath) => (locale === "ar" ? `/ar${path}` : path || "/")

/** Canonical URL and hreflang alternates: English unprefixed, Arabic under /ar. */
export function alternates(locale: Locale, path: PagePath): Metadata["alternates"] {
  const en = urlOf("en", path)
  return { canonical: urlOf(locale, path), languages: { en, ar: urlOf("ar", path), "x-default": en } }
}

/**
 * A page's title, description, alternates and link-preview tags. The preview
 * image is drawn by app/[locale]/opengraph-image.tsx; it is named here too
 * because a page's own `openGraph` replaces its parent's whole, image and all.
 */
export function pageMeta(locale: Locale, path: PagePath, title: string, description: string, preview?: { url: string; width: number; height: number; alt: string }): Metadata {
  const image = preview ?? { url: `/${locale}/opengraph-image`, width: 1200, height: 630, alt: SITE.name }
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: {
      type: "website", siteName: SITE.name, locale: locale === "ar" ? "ar_LB" : "en_US",
      url: urlOf(locale, path), title, description, images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  }
}

/** Person JSON-LD (docs/brief.md, SEO), rendered once per page by the layout. */
export function personJsonLd(jobTitle: string) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE.name,
    jobTitle,
    url: SITE.url,
    email: `mailto:${SITE.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Beirut", addressCountry: "LB" },
    areaServed: ["Lebanon", "Worldwide"],
    knowsAbout: ["Web development", "Shopify development", "Mobile app development", "Next.js", "React Native", "Bilingual English and Arabic websites"],
    sameAs: [SITE.github, SITE.linkedin],
  }
  // Escaped so the JSON can never close its own <script> tag.
  return JSON.stringify(data).replace(/</g, "\\u003c")
}
