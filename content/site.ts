/** Contact details and links, the same in every language. */
export const SITE = {
  url:      "https://mikelmrad.dev",
  name:     "Mikel Mrad",
  email:    "mikelmrad.work@gmail.com",
  phone:    "+961 70 036 858",
  whatsapp: "https://wa.me/96170036858",
  github:   "https://github.com/mikelmrad",
  linkedin: "https://www.linkedin.com/in/mikel-mrad/",
  cv:       "/cv/mikel-mrad-cv.pdf",
  timeZone: "Asia/Beirut",
} as const

/** Deep-merge a partial translation over the English original: anything not yet
 *  translated reads in English instead of breaking the page. */
export function localized<T>(en: T, ar: DeepPartial<T> | undefined): T {
  if (ar === undefined) return en
  if (Array.isArray(en)) {
    const a = ar as unknown[]
    return en.map((v, i) => (i < a.length ? localized(v, a[i] as DeepPartial<typeof v>) : v)) as T
  }
  if (en && typeof en === "object") {
    const out = { ...en } as Record<string, unknown>
    for (const [k, v] of Object.entries(ar as object)) {
      out[k] = localized((en as Record<string, unknown>)[k], v as DeepPartial<unknown>)
    }
    return out as T
  }
  return ar as T
}

export type DeepPartial<T> = T extends (infer U)[]
  ? DeepPartial<U>[]
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T
