/**
 * The seven projects, in ribbon order (docs/brief.md, Project content).
 * `points` are Mikel's own copy: use them as written. The intros and all the
 * Arabic were drafted from them on Dec 23, 2026: no fact in them is new.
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
  /** For a client: what it is and what it does for the people using it. */
  intro: string
  /** For a developer: how it is built. Mikel's own notes, as written. */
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
      intro: "A site in English and Arabic for an architecture and real estate developer. Buyers filter the homes for sale, open the one they like, and ask about it on WhatsApp with the unit already filled in.",
      points: [
        "Bilingual English / Arabic site for an architecture and real estate developer, rebuilt from an approved static mockup: 39 routes exported as 78 static pages on Cloudflare Workers, with RTL through a stylis-plugin-rtl Emotion cache.",
        "A homes-for-sale store with eight filters held in the query string and unit-tested with Vitest, plus apartment pages with a lightbox and a WhatsApp enquiry prefilled per unit.",
        "Lenis smooth scroll on fine pointers only, a custom blend-mode cursor, and a Playwright script that compares every route against the mockup at three widths.",
        "SEO: per-page titles and descriptions in both languages with hreflang alternates, and a Google Business Profile set up for local search and Maps.",
      ],
    },
    ar: {
      category: "هندسة معمارية وعقارات / بالعربية والإنجليزية",
      role: "التصميم والتطوير",
      intro: "موقع بالعربية والإنجليزية لشركة هندسة معمارية وتطوير عقاري. يختار المشتري بين المنازل المعروضة للبيع، ويفتح ما يعجبه، ويسأل عنه عبر واتساب برسالة تتضمن الوحدة مسبقاً.",
      points: [
        "موقع ثنائي اللغة لشركة هندسة معمارية وتطوير عقاري، أُعيد بناؤه من تصميم ثابت معتمد: 39 مساراً صُدّرت إلى 78 صفحة ثابتة على Cloudflare Workers، مع دعم الاتجاه من اليمين إلى اليسار عبر ذاكرة Emotion وstylis-plugin-rtl.",
        "متجر للمنازل المعروضة للبيع بثمانية فلاتر محفوظة في الرابط ومختبرة بـ Vitest، مع صفحات للشقق فيها معرض صور ورسالة واتساب جاهزة لكل وحدة.",
        "تمرير سلس بـ Lenis للأجهزة ذات المؤشر الدقيق فقط، ومؤشر مخصّص، وسكربت Playwright يقارن كل صفحة بالتصميم على ثلاثة مقاسات.",
        "SEO: عناوين وأوصاف لكل صفحة باللغتين مع وسوم hreflang، وملف Google Business Profile للبحث المحلي والخرائط.",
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
      intro: "A site that shows guests the apartment before they book. They walk through a 3D floor plan, send a booking request on WhatsApp, and find everything about their stay in a searchable guest manual.",
      points: [
        "Static marketing site and guest manual for a rental apartment: Next.js 15 App Router exported to plain files on Vercel, every string and room read from JSON the owner edits, and missing photos falling back to placeholder tiles.",
        "An SVG floor plan generated from room data that lazy-loads a react-three-fiber 3D view on first hover, focus or tap, with extruded walls, furniture and a camera that flies into the clicked room.",
        "A GSAP ScrollTrigger arrival up a drawn facade, Lenis smooth scroll, a validated booking form that hands off to WhatsApp, and a searchable, filterable guest manual kept out of search with noindex.",
        "SEO: hreflang across English, Arabic and French routes, Open Graph, a static sitemap and robots, and schema.org VacationRental plus FAQPage JSON-LD generated from the same data.",
      ],
    },
    ar: {
      category: "إيجار قصير الأمد / مخطط ثلاثي الأبعاد",
      role: "التصميم والتطوير",
      intro: "موقع يُري الضيوف الشقة قبل الحجز. يتجوّلون في مخطط ثلاثي الأبعاد، ويرسلون طلب الحجز عبر واتساب، ويجدون كل ما يخص إقامتهم في دليل قابل للبحث.",
      points: [
        "موقع تسويقي ثابت ودليل للضيوف لشقة للإيجار: Next.js 15 App Router مُصدَّر إلى ملفات ثابتة على Vercel، وكل نص وغرفة يُقرأ من ملفات JSON يعدّلها المالك، مع مربعات بديلة للصور الناقصة.",
        "مخطط SVG يُولَّد من بيانات الغرف ويحمّل عرضاً ثلاثي الأبعاد بـ react-three-fiber عند أول تفاعل، بجدران مجسّمة وأثاث وكاميرا تنتقل إلى الغرفة المختارة.",
        "مشهد وصول بـ GSAP ScrollTrigger على واجهة مرسومة، وتمرير سلس بـ Lenis، ونموذج حجز مع تحقّق من البيانات ينتقل إلى واتساب، ودليل للضيوف قابل للبحث والتصفية ومستبعد من نتائج البحث بـ noindex.",
        "SEO: وسوم hreflang للإنجليزية والعربية والفرنسية، وOpen Graph، وخريطة موقع وملف robots، وبيانات schema.org من نوع VacationRental وFAQPage مولّدة من المصدر نفسه.",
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
      intro: "A marketing site for a brand agency, in English and Arabic. The Arabic is laid out from right to left, not just translated, and nothing tracks a visitor until they agree to it.",
      points: [
        "Bilingual English / Arabic marketing site on the Next.js 16 App Router with true RTL that physically flips CSS via a stylis-plugin-rtl Emotion cache and a direction-aware theme.",
        "GDPR-style consent-gated analytics across GA4, Meta Pixel and LinkedIn Insight Tag, plus SEO routes for sitemap, robots and metadata.",
        "An EmailJS contact form and a strict styled()-only component architecture throughout.",
      ],
    },
    ar: {
      category: "موقع وكالة / بالعربية والإنجليزية",
      role: "منصة ويب مخصّصة",
      intro: "موقع تسويقي لوكالة علامات تجارية بالعربية والإنجليزية. النسخة العربية مصمّمة من اليمين إلى اليسار، لا مترجمة فقط، ولا يُتتبَّع أي زائر قبل موافقته.",
      points: [
        "موقع تسويقي ثنائي اللغة على Next.js 16 App Router باتجاه حقيقي من اليمين إلى اليسار، يقلب CSS فعلياً عبر ذاكرة Emotion وstylis-plugin-rtl وسمة تراعي الاتجاه.",
        "تحليلات لا تعمل إلا بعد الموافقة على نمط GDPR، تشمل GA4 وMeta Pixel وLinkedIn Insight Tag، مع مسارات SEO لخريطة الموقع وrobots والبيانات الوصفية.",
        "نموذج تواصل عبر EmailJS، وبنية مكوّنات صارمة تعتمد styled() فقط.",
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
      intro: "A portfolio for a junior architect in Beirut, made to put her work in front of studios. Each project opens into its renders, drawings and concept.",
      points: [
        "A portfolio that puts an architect's work in front of studios.",
        "A site for a junior architect in Beirut. Each project opens into its renders, drawings and concept, laid out so the work leads and the site stays out of the way. Smooth scrolling, a contact form that lands in her inbox, and a layout that holds up on a phone.",
      ],
    },
    ar: {
      category: "معرض أعمال معماري",
      role: "التصميم والتطوير",
      intro: "معرض أعمال لمعمارية في بداية مسيرتها في بيروت، صُمّم ليضع أعمالها أمام المكاتب الهندسية. يفتح كل مشروع على صوره ورسوماته وفكرته.",
      points: [
        "معرض يضع أعمال معمارية أمام المكاتب الهندسية.",
        "موقع لمعمارية في بداية مسيرتها في بيروت. يفتح كل مشروع على صوره ورسوماته وفكرته، بترتيب يجعل العمل في الواجهة والموقع في الخلفية. تمرير سلس، ونموذج تواصل يصل إلى بريدها، وتصميم يعمل جيداً على الهاتف.",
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
      intro: "An online store for custom printed records where the order ends in a WhatsApp chat, not a card form. The customer builds it on the site and sends it as a ready message.",
      points: [
        "Custom storefront where checkout hands off to WhatsApp: the order is composed client-side and delivered as a structured message, removing payment-gateway friction for a local market.",
        "Supabase backs the catalogue and order records; Cloudflare fronts delivery and caching.",
      ],
    },
    ar: {
      category: "تجارة إلكترونية / الطلب عبر واتساب",
      role: "المطوّر الوحيد",
      intro: "متجر لأسطوانات مطبوعة حسب الطلب، ينتهي فيه الطلب بمحادثة واتساب لا بنموذج بطاقة. يجهّز الزبون طلبه على الموقع ويرسله رسالةً جاهزة.",
      points: [
        "متجر مخصّص ينتقل فيه الدفع إلى واتساب: يُجهَّز الطلب في المتصفح ويُرسل كرسالة منظّمة، من دون تعقيدات بوابات الدفع في السوق المحلية.",
        "يحفظ Supabase المنتجات وسجلات الطلبات، ويتولّى Cloudflare التوصيل والتخزين المؤقت.",
      ],
    },
  },
  {
    slug: "the-outlets",
    url: "https://theoutletslb.com",
    tags: ["Shopify", "Liquid"],
    ...shots("the-outlets", "The Outlets", {
      desktop: "home page with the pink anime and red gadget mascots plugged into each other",
      mobile: "three phone screens: the home, a product and a collection",
      overlays: ["a product page for 3D anime lamps", "the Gadget Outlet collection", "shop by price and how ordering works", "frequently asked questions above the large wordmark"],
    }),
    en: {
      title: "The Outlets",
      category: "E-commerce / Shopify",
      year: "Since 2022",
      role: "Co-founder & developer",
      intro: "A gadget and anime store I co-founded and have run since 2022. I built the shop and I run it day to day, from the catalogue to the checkout.",
      points: [
        "Co-founded the business and built its custom Shopify Liquid storefront with bespoke sections and responsive product pages.",
        "Own product, operations and day-to-day decision-making, running the store end-to-end from catalogue and merchandising through to checkout.",
      ],
    },
    ar: {
      category: "تجارة إلكترونية / Shopify",
      year: "منذ 2022",
      role: "شريك مؤسس ومطوّر",
      intro: "متجر للأدوات الذكية ومنتجات الأنمي شاركت في تأسيسه وأديره منذ 2022. بنيت المتجر وأديره يوماً بيوم، من المنتجات حتى الدفع.",
      points: [
        "شاركت في تأسيس المشروع وبنيت واجهته المخصّصة بـ Shopify Liquid، بأقسام مصمّمة له وصفحات منتجات متجاوبة.",
        "أتولّى المنتج والعمليات والقرارات اليومية، وأدير المتجر كاملاً من المنتجات والعرض حتى الدفع.",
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
      intro: "A Shopify store for a nutrition brand, designed for phones first and handed over fully set up, from the product pages to the store settings.",
      points: [
        "Conversion-focused Shopify storefront with Liquid theming, custom sections and mobile-first responsive design.",
        "Delivered end-to-end as a freelance engagement: custom product and collection templates, theme performance tuning, and full store configuration.",
      ],
    },
    ar: {
      category: "تجارة إلكترونية / Shopify",
      year: "يناير 2026",
      role: "عمل حر",
      intro: "متجر Shopify لعلامة مكمّلات غذائية، مصمّم للهاتف أولاً ومسلَّم جاهزاً بالكامل، من صفحات المنتجات إلى إعدادات المتجر.",
      points: [
        "متجر Shopify يركّز على المبيعات، بقالب Liquid وأقسام مخصّصة وتصميم متجاوب يبدأ من الهاتف.",
        "تنفيذ كامل كعمل حر: قوالب مخصّصة للمنتجات والمجموعات، وتحسين أداء القالب، وإعداد المتجر كاملاً.",
      ],
    },
  },
]

export const projects = (locale: Locale): Project[] =>
  SOURCES.map(({ en, ar, ...p }) => ({ ...p, copy: locale === "ar" ? localized(en, ar) : en }))

export const projectSlugs = SOURCES.map((p) => p.slug)

/** The one after it, round to the first again. */
export const nextOf = (list: Project[], slug: string) => list[(list.findIndex((p) => p.slug === slug) + 1) % list.length]
