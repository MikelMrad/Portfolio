/**
 * The pricing page. Mikel's final copy from the old site (lib/content.ts and
 * lib/content-ar.ts, Oct 2026): change it only when he asks.
 *
 * - Nothing offered may include data entry (adding a client's products or content).
 * - Arabic writes prices in words ("900 دولار"): "$900" gets reordered by bidi
 *   inside a right-to-left line.
 * - No em or en dashes in anything a visitor reads.
 */
import type { Locale } from "@/i18n/routing"

export type Service = { id: "stores" | "websites" | "apps"; title: string; body: string; price: string; note: string }
export type CarePlan = { name: string; price: string; items: string[] }
export type Step = { title: string; body: string }
export type Qa = { q: string; a: string }

export type Pricing = {
  label: string
  title: string
  intro: string
  services: Service[]
  included: { label: string; items: string[]; note: string }
  care: { label: string; body: string; price: string; note: string; plans: CarePlan[] }
  process: { label: string; steps: Step[] }
  faq: { label: string; items: Qa[] }
}

const en: Pricing = {
  label: "Pricing",
  title: "What I build",
  intro: "One price, a clear scope, no surprises.",
  services: [
    {
      id: "stores", title: "Online stores",
      body: "Shopify stores built for how people here buy: WhatsApp orders, cash on delivery, Whish, delivery zones. Pixel and analytics ready for your ads.",
      price: "Starting at $600",
      note: "Includes onboarding and 1 year of free bug fixes",
    },
    {
      id: "websites", title: "Websites",
      body: "Fast custom sites in English and Arabic, with real right-to-left layout, not flipped text. Built to show up on Google and turn visits into messages.",
      price: "Starting at $900",
      note: "Includes onboarding and 1 year of free bug fixes",
    },
    {
      id: "apps", title: "Apps",
      body: "iOS and Android apps in React Native, from booking systems to dashboards.",
      price: "Quoted after a call",
      note: "Includes onboarding and 3 months of free bug fixes",
    },
  ],
  included: {
    label: "Every build includes",
    items: [
      "Onboarding: a walkthrough so you can run it yourself",
      "1 year of free bug fixes (3 months for apps)",
      "Everything set up in your name, with full access",
    ],
    note: "Bug fixes cover anything that breaks. New features and design changes are quoted separately or covered by a Care plan.",
  },
  care: {
    label: "Care plans",
    body: "After launch, I keep your site running and up to date. Care covers maintenance and small changes; Care+ adds more for a growing business.",
    price: "From $200 a year",
    note: "Available any time after launch",
    plans: [
      {
        name: "Care", price: "$200 a year",
        items: ["Updates, security and backups", "Any issue fixed within 48 hours", "Small fixes and design tweaks"],
      },
      {
        name: "Care+", price: "$450 a year",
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
  process: {
    label: "How I work",
    steps: [
      { title: "Free call",               body: "20 minutes to understand your business and what you need." },
      { title: "Fixed quote in 48 hours", body: "One price, a clear scope, no surprises." },
      { title: "Weekly previews",         body: "You see progress every week and give feedback as we go." },
      { title: "Launch and support",      body: "I launch it, train you, and fix any bug free for a year (3 months for apps)." },
    ],
  },
  faq: {
    label: "FAQ",
    items: [
      { q: "How much does a website cost?", a: "Stores start at $600 and custom websites at $900. You get a fixed quote within 48 hours of our call." },
      { q: "How long does it take?", a: "Most stores take 2 to 3 weeks and websites 3 to 4." },
      { q: "Do you work with clients outside Lebanon?", a: "Yes. I work with clients in the Gulf, Europe and North America, fully remote." },
      { q: "Can my customers pay by cash on delivery or WhatsApp?", a: "Yes. I set up cash on delivery, Whish, WhatsApp orders and card payments where available." },
      { q: "Do I own my website?", a: "Yes. Everything is set up in your name, and you get full access." },
      { q: "What happens after launch?", a: "Stores and websites get 1 year of free bug fixes, and apps get 3 months. After that, you can keep it on a Care or Care+ plan." },
    ],
  },
}

const ar: Pricing = {
  label: "الأسعار",
  title: "ما أبنيه",
  intro: "سعر واحد، ونطاق عمل واضح، ومن دون مفاجآت.",
  services: [
    {
      id: "stores", title: "متاجر إلكترونية",
      body: "متاجر Shopify مبنية على طريقة الشراء هنا: الطلب عبر واتساب، والدفع عند الاستلام، وWhish، ومناطق التوصيل. مع Pixel وأدوات التحليل جاهزة لإعلاناتك.",
      price: "ابتداءً من 600 دولار",
      note: "تشمل جلسة تعريفية وسنة من إصلاح الأخطاء مجاناً",
    },
    {
      id: "websites", title: "مواقع إلكترونية",
      body: "مواقع مخصّصة وسريعة بالعربية والإنجليزية، باتجاه حقيقي من اليمين إلى اليسار، لا مجرد نص مقلوب. مبنية لتظهر على Google وتحوّل الزيارات إلى رسائل.",
      price: "ابتداءً من 900 دولار",
      note: "تشمل جلسة تعريفية وسنة من إصلاح الأخطاء مجاناً",
    },
    {
      id: "apps", title: "تطبيقات",
      body: "تطبيقات iOS وAndroid بـ React Native، من أنظمة الحجز إلى لوحات التحكم.",
      price: "السعر بعد مكالمة تعارف",
      note: "تشمل جلسة تعريفية و3 أشهر من إصلاح الأخطاء مجاناً",
    },
  ],
  included: {
    label: "كل مشروع يشمل",
    items: [
      "جلسة تعريفية تشرح لك كيف تدير موقعك بنفسك",
      "سنة من إصلاح الأخطاء مجاناً (3 أشهر للتطبيقات)",
      "كل شيء مسجّل باسمك، مع صلاحيات وصول كاملة",
    ],
    note: "إصلاح الأخطاء يشمل أي شيء يتعطّل. أما الميزات الجديدة وتعديلات التصميم فلها عرض سعر منفصل، أو تغطيها باقة Care.",
  },
  care: {
    label: "باقات الصيانة",
    body: "بعد الإطلاق، أحافظ على عمل موقعك وتحديثه. باقة Care للصيانة والتعديلات الصغيرة، وباقة Care+ تضيف المزيد لمشروع ينمو.",
    price: "ابتداءً من 200 دولار سنوياً",
    note: "متاحة في أي وقت بعد الإطلاق",
    plans: [
      {
        name: "Care", price: "200 دولار سنوياً",
        items: ["تحديثات وحماية ونسخ احتياطية", "إصلاح أي مشكلة خلال 48 ساعة", "إصلاحات وتعديلات صغيرة على التصميم"],
      },
      {
        name: "Care+", price: "450 دولار سنوياً",
        items: [
          "كل ما تشمله باقة Care",
          "قسم أو صفحة جديدة واحدة كل ثلاثة أشهر كحدّ أقصى",
          "فحص السرعة وتحسين الظهور على Google",
          "جلسة تعريفية لأي موظف جديد",
          "أولوية في الدعم، والرد خلال 24 ساعة",
        ],
      },
    ],
  },
  process: {
    label: "كيف أعمل",
    steps: [
      { title: "مكالمة مجانية",             body: "20 دقيقة لأفهم عملك وما تحتاجه." },
      { title: "عرض سعر ثابت خلال 48 ساعة", body: "سعر واحد، ونطاق عمل واضح، ومن دون مفاجآت." },
      { title: "معاينة كل أسبوع",           body: "ترى التقدّم كل أسبوع وتشاركني ملاحظاتك أولاً بأول." },
      { title: "الإطلاق والدعم",            body: "أطلق الموقع، وأدرّبك عليه، وأصلح أي خلل مجاناً لمدة سنة (3 أشهر للتطبيقات)." },
    ],
  },
  faq: {
    label: "أسئلة شائعة",
    items: [
      { q: "كم تكلفة الموقع؟", a: "تبدأ المتاجر من 600 دولار والمواقع المخصّصة من 900 دولار. تحصل على عرض سعر ثابت خلال 48 ساعة من مكالمتنا." },
      { q: "كم يستغرق التنفيذ؟", a: "معظم المتاجر تستغرق من أسبوعين إلى 3 أسابيع، والمواقع من 3 إلى 4 أسابيع." },
      { q: "هل تعمل مع عملاء خارج لبنان؟", a: "نعم. أعمل مع عملاء في الخليج وأوروبا وأمريكا الشمالية، عن بُعد بالكامل." },
      { q: "هل يمكن لعملائي الدفع عند الاستلام أو عبر واتساب؟", a: "نعم. أُعِدّ الدفع عند الاستلام وWhish وطلبات واتساب والدفع بالبطاقة حيث يتوفّر." },
      { q: "هل أملك موقعي؟", a: "نعم. كل شيء يُسجَّل باسمك، وتحصل على صلاحيات الوصول الكاملة." },
      { q: "ماذا يحدث بعد الإطلاق؟", a: "المتاجر والمواقع تحصل على سنة من إصلاح الأخطاء مجاناً، والتطبيقات على 3 أشهر. بعدها يمكنك الاشتراك في باقة Care أو Care+." },
    ],
  },
}

export const pricing = (locale: Locale): Pricing => (locale === "ar" ? ar : en)
