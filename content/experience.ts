/**
 * The Stack page's experience timeline, stack and education (docs/brief.md,
 * Stack page). Anything missing from `ar` reads in English.
 */
import type { Locale } from "@/i18n/routing"
import { localized, type DeepPartial } from "./site"

export type Role = { dates: string; title: string; type: string; summary: string; tags: string[] }
export type StackGroup = { label: string; items: string[] }

export type Experience = {
  employer: string
  intro: string
  roles: Role[]
  stack: StackGroup[]
  education: string
}

const en: Experience = {
  employer: "York Press",
  intro: "Beirut, Lebanon · 2024 to present. Multi-tenant exam-registration platform. 5 country tenants, one codebase.",
  roles: [
    {
      dates: "Feb 2026 to present", title: "Front-End Engineer & Mobile Lead", type: "Full-time",
      summary: "Became Front-End Lead after driving core platform initiatives: the school registration flow, education categories, and the dashboard builder. Took on Mobile Lead, leading a 3-engineer team building the iOS & Android app in React Native / Expo, and shipped OTP verification for mobile signup and password reset full-stack, from the Node.js auth microservice to the app screens.",
      tags: ["React Native", "Expo", "Node.js", "Zustand", "TypeScript"],
    },
    {
      dates: "May 2025 to Feb 2026", title: "Front-End Developer", type: "Full-time",
      summary: "Owned frontend feature delivery across the platform. Architected a multi-gateway payment system using the Strategy Pattern to route PayPal and Paymob by country, and built an end-to-end UTM tracking pipeline attributing Meta and Google ad spend across domain redirects.",
      tags: ["Next.js", "Apollo", "GraphQL", "MUI"],
    },
    {
      dates: "Nov 2024 to May 2025", title: "Front-End Developer", type: "Part-time",
      summary: "Delivered frontend features for the exam registration platform. Built reusable React components, refined group-aware exam selection logic, and contributed to dashboard and core user-flow improvements. Earned a transition to full-time.",
      tags: ["React", "TypeScript", "MUI"],
    },
    {
      dates: "Jul 2024 to Oct 2024", title: "Web Development Intern", type: "Internship",
      summary: "First role on the engineering team. Contributed production frontend features in React and Next.js, built and styled UI components, and resolved bugs across the registration experience.",
      tags: ["React", "Next.js"],
    },
  ],
  stack: [
    { label: "Languages", items: ["TypeScript", "JavaScript", "Java", "C++", "HTML", "CSS"] },
    { label: "Frameworks & libraries", items: ["Next.js", "React", "React Native", "Node.js", "Express", "Redux", "GraphQL", "Apollo Client", "MUI", "Emotion", "Tailwind", "Shopify Liquid"] },
    { label: "AI", items: ["Claude Code", "Claude subagents & skills", "MCP", "ChatGPT", "fal.ai API"] },
    { label: "Motion & 3D", items: ["GSAP", "Three.js", "React Three Fiber", "Lenis", "Framer Motion"] },
    { label: "Tools & platforms", items: ["Git", "Docker", "Figma", "Postman", "Shopify", "Vercel", "Cloudflare", "EmailJS", "Zustand", "next-intl", "Meta Pixel", "GA4", "Photoshop"] },
    { label: "Testing", items: ["Vitest", "Playwright"] },
    { label: "Databases", items: ["MongoDB", "Firebase", "Supabase"] },
  ],
  education: "Holy Spirit University of Kaslik (USEK), BSc Computer Science, 2021 to 2024.",
}

/** Drafted from the English on Dec 23, 2026. Names and tech stay in Latin script. */
const ar: DeepPartial<Experience> = {
  intro: "بيروت، لبنان · من 2024 حتى الآن. منصة للتسجيل في الامتحانات تخدم عدة جهات. 5 بلدان على قاعدة شيفرة واحدة.",
  roles: [
    { dates: "فبراير 2026 حتى الآن", title: "مهندس واجهات وقائد فريق تطبيقات الجوال", type: "دوام كامل", summary: "أصبحت قائد فريق الواجهات بعد قيادة مبادرات أساسية في المنصة: مسار تسجيل المدارس، وفئات التعليم، وأداة بناء لوحات التحكم. ثم توليت قيادة تطبيقات الجوال، أقود فريقاً من 3 مهندسين يبني تطبيق iOS وAndroid بـ React Native / Expo، وأطلقت التحقق برمز OTP لإنشاء الحساب واستعادة كلمة المرور من البداية إلى النهاية، من خدمة المصادقة بـ Node.js حتى شاشات التطبيق." },
    { dates: "مايو 2025 إلى فبراير 2026", title: "مطوّر واجهات", type: "دوام كامل", summary: "توليت تنفيذ ميزات الواجهة في المنصة كلها. صمّمت نظام دفع متعدد البوابات بنمط Strategy يوجّه بين PayPal وPaymob بحسب البلد، وبنيت مسار تتبّع UTM كاملاً ينسب إنفاق إعلانات Meta وGoogle عبر التحويل بين النطاقات." },
    { dates: "نوفمبر 2024 إلى مايو 2025", title: "مطوّر واجهات", type: "دوام جزئي", summary: "نفّذت ميزات الواجهة لمنصة التسجيل في الامتحانات. بنيت مكوّنات React قابلة لإعادة الاستخدام، وحسّنت منطق اختيار الامتحانات بحسب المجموعة، وساهمت في تحسين لوحة التحكم ومسارات الاستخدام الأساسية. وانتقلت بعدها إلى الدوام الكامل." },
    { dates: "يوليو 2024 إلى أكتوبر 2024", title: "متدرّب في تطوير الويب", type: "تدريب", summary: "أول دور لي في فريق الهندسة. ساهمت بميزات واجهة فعلية بـ React وNext.js، وبنيت مكوّنات الواجهة ونسّقتها، وأصلحت أخطاء في تجربة التسجيل." },
  ],
  stack: [{ label: "اللغات" }, { label: "أطر العمل والمكتبات" }, { label: "الذكاء الاصطناعي" }, { label: "الحركة والأبعاد الثلاثية" }, { label: "الأدوات والمنصات" }, { label: "الاختبار" }, { label: "قواعد البيانات" }],
  education: "جامعة الروح القدس الكسليك (USEK)، بكالوريوس في علوم الحاسوب، 2021 إلى 2024.",
}

export const experience = (locale: Locale): Experience => (locale === "ar" ? localized(en, ar) : en)
