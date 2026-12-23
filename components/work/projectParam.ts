"use client"
import { useSyncExternalStore } from "react"

/**
 * Which project overlay is open, held in the URL as /work/<slug>: the address
 * of the project's own page (app/[locale]/work/[slug]), so a shared link or a
 * refresh lands there, and the back button closes the overlay. Only the
 * landing mounts this, so only a pushed entry ever puts the two together.
 *
 * `last` outlives `current`: the overlay keeps rendering the project it is
 * sliding away with. Next.js patches history.pushState, so the entries made
 * here carry its router state and back/forward stay client-side.
 */
type State = { current: string | null; last: string | null }

let state: State = { current: null, last: null }
const listeners = new Set<() => void>()

const fromUrl = () => window.location.pathname.match(/^(?:\/ar)?\/work\/([^/]+)\/?$/)?.[1] ?? null
const urlOf = (slug: string) => `${/^\/ar(\/|$)/.test(window.location.pathname) ? "/ar" : ""}/work/${slug}`

function set(current: string | null) {
  if (current === state.current) return
  state = { current, last: current ?? state.last }
  listeners.forEach((l) => l())
}

function subscribe(cb: () => void) {
  set(fromUrl())
  const onPop = () => set(fromUrl())
  listeners.add(cb)
  window.addEventListener("popstate", onPop)
  return () => {
    listeners.delete(cb)
    window.removeEventListener("popstate", onPop)
  }
}

const SERVER: State = { current: null, last: null }

export const useProjectParam = () => useSyncExternalStore(subscribe, () => state, () => SERVER)

/** Read outside React (the ribbon pauses while an overlay is open). */
export const isProjectOpen = () => state.current !== null

export function openProject(slug: string) {
  // Only our own flag: Next's patched pushState adds its router state itself,
  // and skips syncing its router if handed a state that already carries it.
  window.history.pushState({ mmProject: true }, "", urlOf(slug))
  set(slug)
}

/** On to another project from inside the overlay. Replaces the entry rather
 *  than adding one, so Close and the back button still leave the overlay. */
export function swapProject(slug: string) {
  window.history.replaceState({ mmProject: true }, "", urlOf(slug))
  set(slug)
}

/** Always a step back: every open overlay is an entry pushed by openProject. */
export function closeProject() {
  window.history.back()
}
