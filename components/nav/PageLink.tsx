"use client"
import type { ComponentProps, MouseEvent } from "react"
import { Link, usePathname } from "@/i18n/navigation"
import { scrollToTarget } from "@/components/providers/SmoothScroll"
import { useSeamPush } from "./seamNav"

/** A link to a page: from another page it navigates, opening from the seam
 *  (and lands at the top); on that page already it glides back to the top
 *  instead of doing nothing. */
export function PageLink({ href, onClick, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const pathname = usePathname()
  const push = useSeamPush()
  const go = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    if (pathname !== href) { push(href); return }
    // Next frame: the menu sheet has closed by then and released the scroll.
    requestAnimationFrame(() => scrollToTarget(0))
    if (location.hash) history.replaceState(null, "", `${location.pathname}${location.search}`)
  }
  return <Link href={href} aria-current={pathname === href && href !== "/" ? "page" : undefined} onClick={go} {...rest} />
}
