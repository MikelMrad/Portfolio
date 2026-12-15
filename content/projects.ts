/**
 * The seven projects, in ribbon order (docs/brief.md, Project content).
 * Mikel's own copy: use it as written. Arabic is stubbed, so /ar shows the
 * English write-up until `ar` is filled in.
 *
 * Images are in public/work/<slug>/, built from the raw captures by
 * screenshots-raw/build-picks.mjs. Every file is 2560x1600 WebP.
 */
import type { Locale } from "@/i18n/routing"
import { localized, type DeepPartial } from "./site"

export type Shot = { src: string; alt: string; kind: "desktop" | "mobile" | "overlay" }

export type ProjectCopy = {
  title: string
  category: string
  year: string
  role: string
  points: string[]
}

export type Project = {
  slug: string
  /** Live site, or null: Uncle J has none, and nothing may say the store closed. */
  url: string | null
  tags: string[]
  /** Ribbon cards, in order. Never a placeholder. */
  cards: Shot[]
  /** The overlay's image stack, under the write-up. */
  gallery: Shot[]
  copy: ProjectCopy
}

type Source = Omit<Project, "copy"> & { en: ProjectCopy; ar?: DeepPartial<ProjectCopy> }

const shots = (slug: string, title: string, alts: { desktop: string; mobile?: string; overlays: string[] }) => {
  const at = (file: string) => `/work/${slug}/${file}.webp`
  const cards: Shot[] = [
    { src: at("desktop"), alt: `${title}: ${alts.desktop}`, kind: "desktop" },
    ...(alts.mobile ? [{ src: at("mobile"), alt: `${title}: ${alts.mobile}`, kind: "mobile" as const }] : []),
  ]
  const overlays: Shot[] = alts.overlays.map((alt, i) => ({ src: at(`overlay-${i + 1}`), alt: `${title}: ${alt}`, kind: "overlay" }))
  return { cards, gallery: [...cards, ...overlays] }
}

const SOURCES: Source[] = [
  {
    slug: "sylys-group",
    url: "https://sylysgroup.com",
    tags: ["Next.js 16", "MUI 9", "Emotion", "Lenis", "Vitest", "Cloudflare"],
    ...shots("sylys-group", "Sylys Group", {
      desktop: "home page, the wordmark over a resort render",
      mobile: "three phone screens of the home, projects and services",
      overlays: ["projects index", "an apartment page with the store filters", "Arabic home page", "the store section of the home page"],
    }),
    en: {
      title: "Sylys Group",
      category: "Architecture & real estate / Bilingual EN · AR",
      year: "2026",
      role: "Design & development",
      points: [
        "Bilingual English / Arabic site for an architecture and real estate developer, rebuilt from an approved static mockup: 39 routes exported as 78 static pages on Cloudflare Workers, with RTL through a stylis-plugin-rtl Emotion cache.",
        "A homes-for-sale store with eight filters held in the query string and unit-tested with Vitest, plus apartment pages with a lightbox and a WhatsApp enquiry prefilled per unit.",
        "Lenis smooth scroll on fine pointers only, a custom blend-mode cursor, and a Playwright script that compares every route against the mockup at three widths.",
        "SEO: per-page titles and descriptions in both languages with hreflang alternates, and a Google Business Profile set up for local search and Maps.",
      ],
    },
  },
  {
    slug: "bayt-baytouti",
    url: "https://baytbaytouti.vercel.app",
    tags: ["Next.js 15", "Tailwind 4", "Three.js", "React Three Fiber", "GSAP", "Lenis"],
    ...shots("bayt-baytouti", "Bayt Baytouti", {
      desktop: "home page with the drawn facade",
      mobile: "three phone screens: the home, the front door on the way up, and the floor plan",
      overlays: ["the floor plan", "the front door at the top of the arrival", "the booking form", "the guest manual"],
    }),
    en: {
      title: "Bayt Baytouti",
      category: "Short-stay rental / 3D floor plan",
      year: "2026",
      role: "Design & development",
      points: [
        "Static marketing site and guest manual for a rental apartment: Next.js 15 App Router exported to plain files on Vercel, every string and room read from JSON the owner edits, and missing photos falling back to placeholder tiles.",
        "An SVG floor plan generated from room data that lazy-loads a react-three-fiber 3D view on first hover, focus or tap, with extruded walls, furniture and a camera that flies into the clicked room.",
        "A GSAP ScrollTrigger arrival up a drawn facade, Lenis smooth scroll, a validated booking form that hands off to WhatsApp, and a searchable, filterable guest manual kept out of search with noindex.",
        "SEO: hreflang across English, Arabic and French routes, Open Graph, a static sitemap and robots, and schema.org VacationRental plus FAQPage JSON-LD generated from the same data.",
      ],
    },
  },
  {
    slug: "brand-atelier",
    url: "https://brandatelierdigital.com",
    tags: ["Next.js 16", "MUI 9", "Emotion", "next-intl", "EmailJS"],
    ...shots("brand-atelier", "Brand Atelier", {
      desktop: "home page with the hero video",
      mobile: "three phone screens: the hero, a portfolio case and the creator network",
      overlays: ["Arabic home page", "featured creators", "the portfolio", "the list of services"],
    }),
    en: {
      title: "Brand Atelier",
      category: "Agency site / Bilingual EN · AR",
      year: "2026",
      role: "Custom web platform",
      points: [
        "Bilingual English / Arabic marketing site on the Next.js 16 App Router with true RTL that physically flips CSS via a stylis-plugin-rtl Emotion cache and a direction-aware theme.",
        "GDPR-style consent-gated analytics across GA4, Meta Pixel and LinkedIn Insight Tag, plus SEO routes for sitemap, robots and metadata.",
        "An EmailJS contact form and a strict styled()-only component architecture throughout.",
      ],
    },
  },
  {
    slug: "cynthia-nahra",
    url: "https://www.cynthianahra.com",
    tags: ["Next.js 16", "MUI 9", "Framer Motion", "Lenis", "EmailJS"],
    ...shots("cynthia-nahra", "Cynthia Nahra", {
      desktop: "the Beirut Opera project page",
      mobile: "three phone screens: the home, a project page and its renders",
      overlays: ["projects index", "renders and model of the Beirut Opera", "concept drawings of the Student Dorms", "contact and footer"],
    }),
    en: {
      title: "Cynthia Nahra",
      category: "Architecture portfolio",
      year: "2026",
      role: "Design & development",
      points: [
        "A portfolio that puts an architect's work in front of studios.",
        "A site for a junior architect in Beirut. Each project opens into its renders, drawings and concept, laid out so the work leads and the site stays out of the way. Smooth scrolling, a contact form that lands in her inbox, and a layout that holds up on a phone.",
      ],
    },
  },
  {
    slug: "vinylized",
    url: "https://vinylizedlb.com",
    tags: ["Next.js 16", "MUI 9", "Supabase", "Cloudflare", "Lenis"],
    ...shots("vinylized", "Vinylized", {
      desktop: "home page with a printed Pink Floyd record",
      mobile: "three phone screens: the home, a laser-cut record and past works",
      overlays: ["a laser-cut record on the starfield", "past works", "the order form", "pricing"],
    }),
    en: {
      title: "Vinylized",
      category: "E-commerce / Order-to-WhatsApp",
      year: "2026",
      role: "Solo developer",
      points: [
        "Custom storefront where checkout hands off to WhatsApp: the order is composed client-side and delivered as a structured message, removing payment-gateway friction for a local market.",
        "Supabase backs the catalogue and order records; Cloudflare fronts delivery and caching.",
      ],
    },
  },
  {
    slug: "the-outlets",
    url: "https://theoutletslb.com",
    tags: ["Shopify", "Liquid"],
    ...shots("the-outlets", "The Outlets", {
      desktop: "a product page for 3D anime lamps",
      mobile: "three phone screens: the home, a product and a collection",
      overlays: ["home page", "the Gadget Outlet collection", "the anime products row", "frequently asked questions"],
    }),
    en: {
      title: "The Outlets",
      category: "E-commerce / Shopify",
      year: "Since 2022",
      role: "Co-founder & developer",
      points: [
        "Co-founded the business and built its custom Shopify Liquid storefront with bespoke sections and responsive product pages.",
        "Own product, operations and day-to-day decision-making, running the store end-to-end from catalogue and merchandising through to checkout.",
      ],
    },
  },
  {
    slug: "uncle-j-nutrition",
    url: null, // [TODO: store URL]
    tags: ["Shopify", "Liquid"],
    // No phone screenshot yet: the ribbon shows its desktop shot only.
    ...shots("uncle-j-nutrition", "Uncle J Nutrition", {
      desktop: "home page with the creatine tub",
      overlays: ["training photos", "the product page", "the Our Story page"],
    }),
    en: {
      title: "Uncle J Nutrition",
      category: "E-commerce / Shopify",
      year: "Jan 2026",
      role: "Freelance",
      points: [
        "Conversion-focused Shopify storefront with Liquid theming, custom sections and mobile-first responsive design.",
        "Delivered end-to-end as a freelance engagement: custom product and collection templates, theme performance tuning, and full store configuration.",
      ],
    },
  },
]

export const projects = (locale: Locale): Project[] =>
  SOURCES.map(({ en, ar, ...p }) => ({ ...p, copy: locale === "ar" ? localized(en, ar) : en }))

export const projectSlugs = SOURCES.map((p) => p.slug)
