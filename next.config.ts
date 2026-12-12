import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

const withNextIntl = createNextIntlPlugin()

/** The old site's Arabic links carried ?lang=ar instead of a /ar prefix. */
const AR = [{ type: "query" as const, key: "lang", value: "ar" }]

const nextConfig: NextConfig = {
  reactCompiler: true,

  // Redirects run before proxy.ts (the locale routing), so these see the raw
  // URL. Pages are prerendered on Vercel, not `output: "export"`, which would
  // drop all of this.
  async redirects() {
    return [
      // portfolio.mikelmrad.dev is retired: every path lands on the home page.
      { source: "/:path*", has: [{ type: "host", value: "portfolio.mikelmrad.dev" }], destination: "https://mikelmrad.dev/", permanent: true },

      // The old site's tabs: WORK and CONTACT are now sections of the landing,
      // ABOUT (experience, stack, education) is the Stack page.
      { source: "/work", has: AR, destination: "/ar#work", permanent: true },
      { source: "/work", destination: "/#work", permanent: true },
      { source: "/contact", has: AR, destination: "/ar#contact", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
      { source: "/about", has: AR, destination: "/ar/stack", permanent: true },
      { source: "/about", destination: "/stack", permanent: true },
      { source: "/", has: AR, destination: "/ar", permanent: true },

      // The CV's old address, linked from the old site and probably from emails.
      { source: "/docs/Mikel-Mrad-CV.pdf", destination: "/cv/mikel-mrad-cv.pdf", permanent: true },
    ]
  },
}

export default withNextIntl(nextConfig)
