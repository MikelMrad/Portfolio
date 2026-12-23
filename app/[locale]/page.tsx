import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import type { Locale } from "@/i18n/routing"
import { pageMeta } from "@/i18n/seo"
import { MonolineReveal } from "@/components/intro/MonolineReveal"
import { Hero } from "@/components/hero/Hero"
import { ContactSection } from "@/components/contact/ContactSection"
import { WorkSection } from "@/components/work/WorkSection"
import { ServicesSection } from "@/components/services/ServicesSection"
import { pricing } from "@/content/pricing"
import { projects } from "@/content/projects"
import { LandingSnap } from "@/components/providers/LandingSnap"

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "meta" })
  return pageMeta(locale as Locale, "", t("title"), t("description"))
}

/** The landing: the intro, then Hero, the Work ribbon, the services and Contact. */
export default async function Landing({ params }: PageProps<"/[locale]">) {
  const { locale } = await params
  setRequestLocale(locale as Locale)
  const { title, intro, services, included } = pricing(locale as Locale)

  return (
    <>
      <MonolineReveal />
      <Hero />
      <WorkSection projects={projects(locale as Locale)} />
      <ServicesSection data={{ title, intro, services, included }} />
      <ContactSection />
      <LandingSnap />
    </>
  )
}
