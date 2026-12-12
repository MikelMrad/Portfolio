import createMiddleware from "next-intl/middleware"
import type { NextRequest } from "next/server"
import { routing } from "./i18n/routing"

/**
 * Locale routing. English is served unprefixed, Arabic under /ar. The retired
 * portfolio subdomain and the old site's URLs are redirected in
 * next.config.ts, which runs before this.
 *
 * The URL decides the language. Only a first visit (no SEEN cookie yet) reads
 * the browser's languages, so an Arabic browser opening / lands on /ar once;
 * after that / is English, and switching back never bounces to /ar.
 */
const byUrl = createMiddleware(routing)
const byBrowser = createMiddleware({ ...routing, localeDetection: true })

const SEEN = "mm-seen"

export default function proxy(request: NextRequest) {
  if (request.cookies.has(SEEN)) return byUrl(request)
  const response = byBrowser(request)
  response.cookies.set(SEEN, "1", { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" })
  return response
}

export const config = {
  // Skip Next internals, Vercel internals, anything with a file extension, and
  // the per-locale preview images (/en/opengraph-image must not be redirected
  // to the unprefixed path: link scrapers don't all follow redirects).
  matcher: ["/((?!api|_next|_vercel|.*opengraph-image|.*\\..*).*)"],
}
