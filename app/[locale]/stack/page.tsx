import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import type { Locale } from "@/i18n/routing"
import { pageMeta } from "@/i18n/seo"
import { ContactSection } from "@/components/contact/ContactSection"
import { ExperienceSection } from "@/components/experience/ExperienceSection"
import { experience } from "@/content/experience"

export async function generateMetadata({ params }: PageProps<"/[locale]/stack">): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "meta" })
  return pageMeta(locale as Locale, "/stack", t("stackTitle"), t("stackDescription"))
}

export default async function StackPage({ params }: PageProps<"/[locale]/stack">) {
  const { locale } = await params
  setRequestLocale(locale as Locale)
  return (
    <>
      <ExperienceSection data={experience(locale as Locale)} />
      <ContactSection />
    </>
  )
}
