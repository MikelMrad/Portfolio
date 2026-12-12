import { hasLocale } from "next-intl"
import { getRequestConfig } from "next-intl/server"
import { localized } from "@/content/site"
import en from "@/messages/en.json"
import { routing } from "./routing"

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale
  // Arabic is stubbed: anything not yet translated reads in English rather
  // than as a missing-key placeholder.
  const messages = locale === "en" ? en : localized(en, (await import(`@/messages/${locale}.json`)).default)
  return { locale, messages, timeZone: "Asia/Beirut" }
})
