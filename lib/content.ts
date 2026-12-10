/**
 * The business variant (mikelmrad.dev): every piece of copy on that site. The
 * portfolio variant (portfolio.mikelmrad.dev) has its own set, in
 * lib/content-cv.ts; both share the types in lib/content-types.ts.
 * Modules read from here; never hardcode strings in components.
 *
 * Two languages. This file is English and defines the shape (`Content`);
 * lib/content-ar.ts is the Arabic set of the same shape. Components read the
 * active one through `useContent()` (lib/i18n.tsx), never these constants
 * directly. The named exports below remain for the server-side, English-only
 * consumers (the link preview, metadata, the static CV).
 *
 * House rule: no em or en dashes in anything a visitor reads. Use a comma, a
 * period, a colon or a middle dot (·).
 *
 * Contact details (numbers, addresses, links) are not copy: see lib/config.ts.
 */
export { CONTACT } from "./config"
import type { Project, Role, SharedContent, StackCategory } from "./content-types"
export type { Project, Role, StackCategory } from "./content-types"

export const IDENTITY = {
  name:      "MIKEL MRAD",
  /** The hero's eyebrow, carried by the identity card. */
  role:      "FRONT-END / FULL-STACK DEVELOPER · BEIRUT",
  tagline:   "ONLINE STORES, WEBSITES AND APPS.",
  location:  "BEIRUT, LEBANON",
  /**
   * Freelance only: the full-time seat is taken (see ROLES), so nothing on the
   * site may read as looking for another one. Two lengths because the line
   * lands in two box shapes: the identity card narrow and wide.
   */
  availability: {
    short: "OPEN TO FREELANCE",
    long:  "AVAILABLE FOR FREELANCE",
  },
}

// ── Hero ──────────────────────────────────────────────────────────────────────

export const HERO = {
  label:    "STORES · WEBSITES · APPS",
  langs:    "EN · AR",
  headline: "I build online stores and websites that sell.",
  subline:
    "For businesses in Lebanon, the Gulf and anywhere in the world. Shopify and Next.js, Arabic and English, with WhatsApp orders, cash on delivery and ad tracking set up from day one.",
  whatsapp: "MESSAGE ME ON WHATSAPP",
  work:     "SEE MY WORK",
}

/** The proof strip: replaces the old "2+ years / 10+ projects" figures. */
export const PROOF = {
  label: "TRACK RECORD",
  items: [
    "Front-end and mobile lead on a platform running in 5 countries",
    "Co-founder of a Lebanese online store",
    "Shipping since 2022",
  ],
}

/** The figures under the showreel, counted up on arrival. */
export const NUMBERS = {
  label: "BY THE NUMBERS",
  items: [
    { value: 10, suffix: "+", label: "PROJECTS BUILT" },
    { value: 3,  suffix: "+", label: "YEARS SHIPPING" },
    { value: 5,  suffix: "",  label: "COUNTRIES, ONE CODEBASE" },
    { value: 2,  suffix: "",  label: "LANGUAGES · EN AR" },
  ],
}

// ── Services ──────────────────────────────────────────────────────────────────

/** A care plan, shown side by side when the CARE PLANS card is opened. */
export type CarePlan = { name: string; price: string; items: string[] }

/** `id` is stable across languages: the stage maps `svc-<id>` modules by it. */
export type Service = {
  id: string; num: string; title: string; body: string; price: string
  /** A line under the price: what's included, or when it applies. */
  note?: string
  /** What comes with the build, listed when the card is opened. */
  includes?: string[]
  plans?: CarePlan[]
}

/** What a build comes with. Stores and websites get a year of bug fixes,
 *  apps three months. */
const included = (fixes: string) => [
  "Onboarding: a walkthrough so you can run it yourself",
  fixes,
  "Everything set up in your name, with full access",
]

export const SERVICES = {
  label: "WHAT I BUILD",
  /** Shown under the services: what free bug fixes do and don't cover. */
  fixesNote:
    "Bug fixes cover anything that breaks. New features and design changes are quoted separately or covered by a Care plan.",
  items: [
    {
      id: "stores", num: "01", title: "ONLINE\nSTORES",
      body: "Shopify stores built for how people here buy: WhatsApp orders, cash on delivery, Whish, delivery zones. Pixel and analytics ready for your ads.",
      price: "Starting at $600",
      note: "Includes onboarding and 1 year of free bug fixes",
      includes: included("1 year of free bug fixes"),
    },
    {
      id: "websites", num: "02", title: "WEBSITES",
      body: "Fast custom sites in English and Arabic, with real right-to-left layout, not flipped text. Built to show up on Google and turn visits into messages.",
      price: "Starting at $900",
      note: "Includes onboarding and 1 year of free bug fixes",
      includes: included("1 year of free bug fixes"),
    },
    {
      id: "apps", num: "03", title: "APPS",
      body: "iOS and Android apps in React Native, from booking systems to dashboards.",
      price: "Quoted after a call",
      note: "Includes onboarding and 3 months of free bug fixes",
      includes: included("3 months of free bug fixes"),
    },
    {
      id: "care", num: "04", title: "CARE\nPLANS",
      body: "After launch, I keep your site running and up to date. Care covers maintenance and small changes; Care+ adds more for a growing business.",
      price: "From $200 a year",
      note: "Available any time after launch",
      plans: [
        {
          name: "CARE",
          price: "$200 a year",
          items: [
            "Updates, security and backups",
            "Any issue fixed within 48 hours",
            "Small fixes and design tweaks",
          ],
        },
        {
          name: "CARE+",
          price: "$450 a year",
          items: [
            "Everything in Care",
            "Up to 1 new section or page per quarter",
            "Speed and SEO checkups",
            "Onboarding for new staff",
            "Priority support, replies within 24 hours",
          ],
        },
      ],
    },
  ] as Service[],
}

// ── How I work ────────────────────────────────────────────────────────────────

export const PROCESS = {
  label: "HOW I WORK",
  steps: [
    { title: "Free call",                 body: "20 minutes to understand your business and what you need." },
    { title: "Fixed quote in 48 hours",   body: "One price, a clear scope, no surprises." },
    { title: "Weekly previews",           body: "You see progress every week and give feedback as we go." },
    { title: "Launch and support",        body: "I launch it, train you, and fix any bug free for a year (3 months for apps)." },
  ],
}

// ── FAQ ───────────────────────────────────────────────────────────────────────

export const FAQ = {
  label: "FAQ",
  items: [
    {
      q: "How much does a website cost?",
      a: "Stores start at $600 and custom websites at $900. You get a fixed quote within 48 hours of our call.",
    },
    {
      q: "How long does it take?",
      a: "Most stores take 2 to 3 weeks and websites 3 to 4.",
    },
    {
      q: "Do you work with clients outside Lebanon?",
      a: "Yes. I work with clients in the Gulf, Europe and North America, fully remote.",
    },
    {
      q: "Can my customers pay by cash on delivery or WhatsApp?",
      a: "Yes. I set up cash on delivery, Whish, WhatsApp orders and card payments where available.",
    },
    {
      q: "Do I own my website?",
      a: "Yes. Everything is set up in your name, and you get full access.",
    },
    {
      q: "What happens after launch?",
      a: "Stores and websites get 1 year of free bug fixes, and apps get 3 months. After that, you can keep it on a Care or Care+ plan.",
    },
  ],
}

// ── Testimonials ──────────────────────────────────────────────────────────────

/**
 * Quote and role per testimonial, keyed by the `id` in lib/testimonials.ts,
 * which holds the name, business, logo and the `approved` switch.
 */
export const TESTIMONIALS: Record<string, { quote: string; role: string }> = {
  "brand-atelier": {
    quote: "Mikel was very professional from start to finish. He replied quickly and fixed issues fast, even when I changed the same thing several times. He delivered on time and at exactly the price we agreed.",
    role:  "",
  },
  vinylized: {
    quote: "Since the new website launched, we've been getting way more customers. It works as a real sales funnel for the business and it lifted the whole brand.",
    role:  "",
  },
}

/**
 * What a module is called when it is too small to show itself.
 *
 * A card moved into a cell much smaller than the one it was composed for
 * collapses to this title plus EXPAND, and opens full-size on tap (see
 * `isCramped()` in stage.tsx). Projects and services use their own titles, so
 * they're not listed here.
 */
export const MODULE_TITLES: Record<string, string> = {
  hero:         "WHAT I\nBUILD",
  "work-meta":  "SELECTED\nWORK",
  projects:     "PROJECTS",
  reel:         "SELECTED\nWORK",
  services:     "WHAT I\nBUILD",
  cta:          "START A\nPROJECT",
  numbers:      "BY THE\nNUMBERS",
  testimonials: "CLIENTS",
  process:      "HOW I\nWORK",
  experience:   "EXPERIENCE",
  stack:        "STACK",
  education:    "EDUCATION",
  contact:      "CONTACT",
  faq:          "FAQ",
}

// ── Experience ────────────────────────────────────────────────────────────────
// Four roles, one employer. The progression is the story, so `level` drives the
// height of each rung in the timeline module.

export const EMPLOYER = {
  name:     "YORK PRESS",
  location: "BEIRUT, LEBANON",
  span:     "2024 TO PRESENT",
  summary:  "MULTI-TENANT EXAM-REGISTRATION PLATFORM. 5 COUNTRY TENANTS, ONE CODEBASE.",
}

export const ROLES: Role[] = [
  {
    title:  "FRONT-END ENGINEER & MOBILE LEAD",
    type:   "FULL-TIME",
    from:   "FEB 2026",
    to:     "PRESENT",
    months: 7,
    level:  3,
    blurb:
      "Lead a 3-engineer team shipping the iOS and Android app in React Native and Expo. Built OTP signup and password reset end to end, from the Node.js auth service to the app screens.",
    skills: ["REACT NATIVE", "EXPO", "NODE.JS", "ZUSTAND", "TYPESCRIPT"],
  },
  {
    title:  "FRONT-END DEVELOPER",
    type:   "FULL-TIME",
    from:   "MAY 2025",
    to:     "FEB 2026",
    months: 10,
    level:  2,
    blurb:
      "Built payment routing that sends each country to PayPal or Paymob, and ad attribution tracking for Meta and Google across country domains.",
    skills: ["NEXT.JS", "APOLLO", "GRAPHQL", "MUI"],
  },
  {
    title:  "FRONT-END DEVELOPER",
    type:   "PART-TIME",
    from:   "NOV 2024",
    to:     "MAY 2025",
    months: 7,
    level:  1,
    blurb:
      "Built reusable React components and group-aware exam selection logic. Moved to full-time after six months.",
    skills: ["REACT", "TYPESCRIPT", "MUI"],
  },
  {
    title:  "WEB DEVELOPMENT INTERN",
    type:   "INTERNSHIP",
    from:   "JUL 2024",
    to:     "OCT 2024",
    months: 4,
    level:  0,
    blurb:
      "Shipped production features and bug fixes in React and Next.js.",
    skills: ["REACT", "NEXT.JS"],
  },
]

// ── Work ──────────────────────────────────────────────────────────────────────

export const PROJECTS: Project[] = [
  {
    num:      "01",
    title:    "BRAND\nATELIER",
    headline: "A bilingual agency site built for the Gulf.",
    body: [
      "English and Arabic with true right-to-left layout across every page. Privacy-first analytics for Google, Meta and LinkedIn, plus full SEO setup. Delivered on the agreed timeline and budget, through several rounds of changes.",
    ],
    role:     "CUSTOM WEB PLATFORM",
    year:     "2026",
    url:      "https://brandatelierdigital.com",
    images: [
      "/images/work/brandatelier-01.webp",
      "/images/work/brandatelier-02.webp",
      "/images/work/brandatelier-03.webp",
      "/images/work/brandatelier-04.webp",
    ],
    stack:  ["NEXT.JS 16", "MUI", "NEXT-INTL"],
  },
  {
    num:      "02",
    title:    "VINYLIZED",
    headline: "A store where every order lands in WhatsApp.",
    body: [
      "Customers pick their records and tap one button. The site writes the full order into a WhatsApp message, ready for the owner to confirm. No card forms and no gateway fees, in a market that already orders by WhatsApp. Since launch, the owner says the site brings in far more customers.",
    ],
    role:     "SOLO DEVELOPER",
    year:     "2026",
    url:      "https://vinylizedlb.com",
    images: [
      "/images/work/vinylized-01.webp",
      "/images/work/vinylized-02.webp",
      "/images/work/vinylized-03.webp",
      "/images/work/vinylized-04.webp",
    ],
    stack:  ["NEXT.JS", "SUPABASE", "CLOUDFLARE"],
  },
  {
    num:      "03",
    title:    "THE\nOUTLETS",
    headline: "I run my own store, so I build for sales, not just looks.",
    body: [
      "I co-founded The Outlets and built its custom Shopify storefront. I run it every day: products, ads, orders and delivery. Every client store gets what I learned there.",
    ],
    role:     "CO-FOUNDER & DEVELOPER",
    year:     "SINCE 2022",
    url:      "https://theoutletslb.com",
    images: [
      "/images/work/theoutlets-01.webp",
      "/images/work/theoutlets-02.webp",
      "/images/work/theoutlets-03.webp",
      "/images/work/theoutlets-04.webp",
    ],
    stack:  ["SHOPIFY", "LIQUID"],
  },
  {
    num:      "04",
    title:    "UNCLE J\nNUTRITION",
    headline: "A Shopify storefront for a Canadian supplement brand.",
    body: [
      "Custom product and collection templates, mobile-first design and performance tuning, delivered end to end for a client abroad.",
    ],
    role:     "FREELANCE",
    year:     "2026",
    url:      null,
    images: [
      "/images/work/unclej-01.webp",
      "/images/work/unclej-02.webp",
      "/images/work/unclej-03.webp",
      "/images/work/unclej-04.webp",
    ],
    stack:  ["SHOPIFY", "LIQUID"],
  },
  {
    num:      "05",
    title:    "CYNTHIA\nNAHRA",
    headline: "A portfolio that puts an architect's work in front of studios.",
    body: [
      "A site for a junior architect in Beirut. Each project opens into its renders, drawings and concept, laid out so the work leads and the site stays out of the way. Smooth scrolling, a contact form that lands in her inbox, and a layout that holds up on a phone.",
    ],
    role:     "DESIGN & DEVELOPMENT",
    year:     "2026",
    url:      "https://www.cynthianahra.com",
    images: [
      "/images/work/cynthianahra-01.webp",
      "/images/work/cynthianahra-02.webp",
      "/images/work/cynthianahra-03.webp",
      "/images/work/cynthianahra-04.webp",
    ],
    stack:  ["NEXT.JS 16", "MUI", "FRAMER MOTION"],
  },
  {
    num:      "06",
    title:    "SYLYS\nGROUP",
    headline: "An architecture firm's site, with a store for the homes it builds.",
    body: [
      "A bilingual site for an architecture and real estate firm in Beirut, in English and Arabic with true right-to-left. Fourteen projects, and a store for the apartments of Gherfine 455: buyers filter by type, bedrooms, area and price, open a home's floor plan, and ask about it on WhatsApp in one tap. Built as plain static pages, so it opens fast anywhere. Every page has its own title and description in both languages for Google, and the firm has a Google Business Profile so it shows up on Maps.",
    ],
    role:     "DESIGN & DEVELOPMENT",
    year:     "2026",
    url:      "https://sylysgroup.com",
    images: [
      "/images/work/sylys-01.webp",
      "/images/work/sylys-02.webp",
      "/images/work/sylys-03.webp",
      "/images/work/sylys-04.webp",
    ],
    stack:  ["NEXT.JS 16", "MUI", "CLOUDFLARE"],
  },
  {
    num:      "07",
    title:    "BAYT\nBAYTOUTI",
    headline: "A rental apartment's site that sells the stay and books on WhatsApp.",
    body: [
      "A site for a family apartment in Klayat, rented to guests. A drawn building takes you up to the 5th floor, a floor plan you can click shows every room in 3D with its photos, and the booking form sends the dates straight to WhatsApp. Guests also get a searchable manual for the stay, with the same room names as the plan. Set up for search in English, Arabic and French, so Google can read the rental's facts and answers directly.",
    ],
    role:     "DESIGN & DEVELOPMENT",
    year:     "2026",
    url:      "https://baytbaytouti.vercel.app",
    images: [
      "/images/work/baytbaytouti-01.webp",
      "/images/work/baytbaytouti-02.webp",
      "/images/work/baytbaytouti-03.webp",
      "/images/work/baytbaytouti-04.webp",
    ],
    stack:  ["NEXT.JS 15", "THREE.JS", "GSAP"],
  },
]

// ── Stack ─────────────────────────────────────────────────────────────────────

export const STACK: StackCategory[] = [
  {
    id:    "languages",
    label: "LANGUAGES",
    skills: ["TYPESCRIPT", "JAVASCRIPT", "JAVA", "C++", "HTML", "CSS"],
  },
  {
    id:    "frameworks",
    label: "FRAMEWORKS & LIBRARIES",
    skills: [
      "NEXT.JS", "REACT", "REACT NATIVE", "NODE.JS", "EXPRESS", "REDUX",
      "GRAPHQL", "APOLLO CLIENT", "MUI", "EMOTION", "TAILWIND", "SHOPIFY LIQUID",
    ],
  },
  {
    id:    "tools",
    label: "TOOLS & PLATFORMS",
    skills: [
      "GIT", "DOCKER", "FIGMA", "POSTMAN", "SHOPIFY", "VERCEL",
      "ZUSTAND", "NEXT-INTL", "META PIXEL", "GA4", "PHOTOSHOP",
    ],
  },
  { id: "databases", label: "DATABASES", skills: ["MONGODB", "FIREBASE"] },
]

export const TECH_COUNT = STACK.reduce((n, c) => n + c.skills.length, 0)

export const EDUCATION = [
  {
    school: "HOLY SPIRIT UNIVERSITY OF KASLIK",
    short:  "USEK",
    place:  "KASLIK, LEBANON",
    award:  "BSc COMPUTER SCIENCE",
    years:  "2021 TO 2024",
  },
  {
    school: "COLLÈGE SAINTE FAMILLE",
    short:  "CSF",
    place:  "ZALKA, LEBANON",
    award:  "LEBANESE BACCALAUREATE · GENERAL SCIENCES",
    years:  "2020 TO 2021",
  },
]

/**
 * Interface copy: every label, button and caption the modules draw that isn't
 * part of the content above. Arrows are not in these strings: components draw
 * them as separate glyphs that mirror under RTL (`rtl:-scale-x-100`).
 */
export const UI = {
  identity: { portfolio: "PORTFOLIO · 2026", home: "INDEX", homeAria: "Go to index" },
  /** A date range, "FEB 2026 TO PRESENT". */
  range: (from: string, to: string) => `${from} TO ${to}`,
  experience: { label: "EXPERIENCE", months: "MOS" },
  workMeta: { label: "SELECTED", line: "PROJECTS · 2022 TO 2026", tags: "SHOPIFY · NEXT.JS · E-COMMERCE" },
  project: { label: "WORK", views: "VIEWS", visit: "VISIT SITE", more: "MORE" },
  service: { label: "SERVICE", cta: "ASK ABOUT THIS", plansCta: "ASK ABOUT CARE PLANS", included: "WHAT'S INCLUDED" },
  stack:   { label: "STACK", technologies: (n: number) => `${n} TECHNOLOGIES` },
  education: { label: "EDUCATION" },
  testimonials: { label: "WHAT CLIENTS SAY", next: "NEXT", nextAria: "Show the next testimonial", open: "“", close: "”" },
  faq: { count: (n: number) => `${n} QUESTIONS`, all: "ALL QUESTIONS", next: "NEXT" },
  contact: {
    label: "CONTACT",
    headline: "Tell me what you're building.",
    /** The big two-line close; the second line is drawn outlined. */
    big: ["LET'S", "BUILD."] as [string, string],
    line: "I usually reply within a few hours.",
    whatsapp: "WHATSAPP", book: "BOOK A FREE CALL", email: "EMAIL",
    github: "GITHUB", linkedin: "LINKEDIN", cv: "CV",
    footer: "© 2026 MikelMrad", colophon: "· NEXT.JS",
  },
  reel: { label: "SELECTED WORK", open: "VIEW PROJECT", pick: (n: string) => `Show project ${n}` },
  cta: {
    label: "AVAILABILITY", status: "TAKING NEW PROJECTS",
    headline: ["START A", "PROJECT."] as [string, string],
    line: "Tell me what you're building. I usually reply within a few hours.",
    email: "EMAIL",
  },
  /** Under an opened project: the visitor asks for one like it, by name. */
  projectCta: {
    label: "WANT ONE LIKE THIS?",
    message: (title: string) => `Hi Mikel, I saw ${title} on your site and I'd like something like it.`,
  },
  whatsapp: {
    /** Typed into the chat for the visitor; wa.me receives it URL-encoded. */
    message: "Hi Mikel, I'd like to talk about a website.",
    aria: "Message Mikel on WhatsApp",
  },
  expand: "EXPAND",
  close: "CLOSE",
  esc: "ESC",
  step: "TO STEP THROUGH",
  expanded: "EXPANDED",
  roles: (n: number) => `${n} ROLES`,
  tabs: { index: "INDEX", work: "WORK", about: "ABOUT", contact: "CONTACT" },
  dock: {
    hints: "DRAG · FLING · 1-4 · ← → · ESC",
    reset: "RESET GRID", resetAria: "Put the cards back",
    /** The *other* language, named in itself: what the toggle switches to. */
    lang: "عربي", langAria: "التبديل إلى العربية",
    toLight: "Switch to light mode", toDark: "Switch to dark mode",
  },
  demo: {
    tabsPhone: "TAP A TAB TO SWITCH PAGE",
    tabsDesktop: "TABS SWITCH PAGE · OR PRESS 1-4",
    open: "TAP A CARD TO OPEN IT",
    swap: "DRAG ONTO ANOTHER TO SWAP",
    fling: "FLING TO THROW",
    shake: "SHAKE TO RESET",
    shakeOffer: "SHAKE YOUR PHONE TO RESET THE GRID",
    shakeEnable: "ENABLE", shakeLater: "NOT NOW",
    skip: "SKIP DEMO", skipAria: "Close the demonstration",
    watch: "WATCH DEMO", watchAria: "Play a short demonstration of how the site works",
  },
}

/** Everything a language supplies. lib/content-ar.ts implements this. */
export const EN = {
  VARIANT: "business" as const,
  IDENTITY, HERO, PROOF, NUMBERS, SERVICES, PROCESS, FAQ, TESTIMONIALS, MODULE_TITLES,
  EMPLOYER, ROLES, PROJECTS, STACK, TECH_COUNT, EDUCATION, UI,
}
export type Content = typeof EN

// The business set must offer everything the shared components read.
EN satisfies SharedContent
