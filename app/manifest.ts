import type { MetadataRoute } from "next"
import { SITE } from "@/content/site"
import { TONES } from "@/theme/theme"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.name,
    start_url: "/",
    display: "browser",
    background_color: TONES.dark.bg,
    theme_color: TONES.dark.bg,
    icons: [{ src: "/icon-512.png", sizes: "512x512", type: "image/png" }],
  }
}
