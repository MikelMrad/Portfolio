import type { ReactNode } from "react"

/**
 * The real root layout is app/[locale]/layout.tsx, which owns <html>. This
 * pass-through only exists so app/not-found.tsx has a layout for requests that
 * never reach a locale (a missing file, say).
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children
}
