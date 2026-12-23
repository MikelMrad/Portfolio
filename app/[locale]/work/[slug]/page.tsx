import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getTranslations, setRequestLocale } from "next-intl/server"
import type { Locale } from "@/i18n/routing"
import { pageMeta } from "@/i18n/seo"
import { ContactSection } from "@/components/contact/ContactSection"
import { ProjectPage } from "@/components/work/ProjectPage"
import { nextOf, projects, projectSlugs } from "@/content/projects"
import { SITE } from "@/content/site"

export function generateStaticParams() {
  return projectSlugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps<"/[locale]/work/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params
  const project = projects(locale as Locale).find((p) => p.slug === slug)
  if (!project) return {}
  const t = await getTranslations({ locale, namespace: "work" })
  return pageMeta(locale as Locale, `/work/${slug}`, t("caseTitle", { title: project.copy.title }), project.copy.intro, {
    url: `/work/${slug}/og.jpg`, width: 1200, height: 630, alt: project.cards[0].alt,
  })
}

export default async function Page({ params }: PageProps<"/[locale]/work/[slug]">) {
  const { locale, slug } = await params
  setRequestLocale(locale as Locale)
  const list = projects(locale as Locale)
  const project = list.find((p) => p.slug === slug)
  if (!project) notFound()
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.copy.title,
    description: project.copy.intro,
    genre: project.copy.category,
    keywords: project.tags.join(", "),
    image: `${SITE.url}${project.cards[0].src}`,
    url: `${SITE.url}${locale === "ar" ? "/ar" : ""}/work/${slug}`,
    creator: { "@type": "Person", name: SITE.name, url: SITE.url },
    ...(project.url ? { sameAs: project.url } : {}),
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ProjectPage project={project} next={nextOf(list, slug)} />
      <ContactSection />
    </>
  )
}
