import { notFound } from "next/navigation"

/** Any path under a locale that isn't a page: the localized not-found. */
export default function CatchAll() {
  notFound()
}
