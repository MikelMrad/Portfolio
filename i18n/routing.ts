import { defineRouting } from "next-intl/routing"

/**
 * English is unprefixed (/, /pricing, /stack) so every link already shared
 * keeps working; Arabic lives under /ar. The URL alone decides the language:
 * no locale cookie, no detection. proxy.ts sends a visitor whose browser asks
 * for Arabic to /ar on their first visit only, as the old site did.
 */
export const routing = defineRouting({
  locales: ["en", "ar"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  localeDetection: false,
  localeCookie: false,
})

export type Locale = (typeof routing.locales)[number]

export const dirOf = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr")
