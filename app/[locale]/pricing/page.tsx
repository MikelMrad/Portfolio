import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import type { Locale } from "@/i18n/routing"
import { pageMeta } from "@/i18n/seo"
import { ContactSection } from "@/components/contact/ContactSection"
import { PricingSection } from "@/components/pricing/PricingSection"
import { pricing } from "@/content/pricing"

export async function generateMetadata({ params }: PageProps<"/[locale]/pricing">): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "meta" })
  return pageMeta(locale as Locale, "/pricing", t("pricingTitle"), t("pricingDescription"))
}

export default async function PricingPage({ params }: PageProps<"/[locale]/pricing">) {
  const { locale } = await params
  setRequestLocale(locale as Locale)
  const data = pricing(locale as Locale)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: data.faq.items.map((qa) => ({
      "@type": "Question", name: qa.q, acceptedAnswer: { "@type": "Answer", text: qa.a },
    })),
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <PricingSection data={data} />
      <ContactSection />
    </>
  )
}
