import type { MetadataRoute } from "next"
import { projectSlugs } from "@/content/projects"
import { SITE } from "@/content/site"

/** Every page in both languages, each listing the other as its alternate. */
const PATHS = ["", "/pricing", "/stack", ...projectSlugs.map((slug) => `/work/${slug}`)]

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()
  return PATHS.flatMap((path) => {
    const en = `${SITE.url}${path}`
    const ar = `${SITE.url}/ar${path}`
    const alternates = { languages: { en, ar } }
    return [
      { url: en, lastModified: now, changeFrequency: "monthly" as const, priority: path ? 0.8 : 1, alternates },
      { url: ar, lastModified: now, changeFrequency: "monthly" as const, priority: path ? 0.6 : 0.8, alternates },
    ]
  })
}
