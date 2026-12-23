"use client"
import type { MouseEvent } from "react"
import { scrollToTarget } from "@/components/providers/SmoothScroll"
import { pickProjectType, type ProjectType } from "./projectType"

/** For a link to #contact: down to the form, with this service picked in it. */
export const useStartProject = () => (type: ProjectType) => (e: MouseEvent<HTMLAnchorElement>) => {
  pickProjectType(type)
  if (e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault()
  scrollToTarget("#contact")
  history.replaceState(null, "", `${location.pathname}#contact`)
}
