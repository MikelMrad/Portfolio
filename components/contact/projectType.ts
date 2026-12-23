"use client"
import { useSyncExternalStore } from "react"

/**
 * What the visitor wants built, shared by the contact form and whatever leads
 * to it: a service row on /pricing picks its own type on the way down, so the
 * form is already filled in when they get there.
 */
export const PROJECT_TYPES = ["stores", "websites", "apps", "other"] as const
export type ProjectType = (typeof PROJECT_TYPES)[number]

let picked: ProjectType | null = null
const listeners = new Set<() => void>()
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb) } }

export function pickProjectType(type: ProjectType | null) {
  picked = type
  listeners.forEach((l) => l())
}

export const useProjectType = () => useSyncExternalStore(subscribe, () => picked, () => null)
