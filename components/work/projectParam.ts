"use client"
import { useSyncExternalStore } from "react"

/**
 * Which project overlay is open, held in the URL as ?project=<slug> so an
 * overlay can be shared, and closed with the browser's back button.
 *
 * `last` outlives `current`: the overlay keeps rendering the project it is
 * sliding away with. Next.js patches history.pushState, so the entries made
 * here carry its router state and back/forward stay client-side.
 */
type State = { current: string | null; last: string | null }

let state: State = { current: null, last: null }
let synced = false
const listeners = new Set<() => void>()

const fromUrl = () => new URLSearchParams(window.location.search).get("project")

function set(current: string | null) {
  if (current === state.current) return
  state = { current, last: current ?? state.last }
  listeners.forEach((l) => l())
}

function subscribe(cb: () => void) {
  if (!synced) { synced = true; set(fromUrl()) }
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
  const url = new URL(window.location.href)
  url.searchParams.set("project", slug)
  url.hash = ""
  // Only our own flag: Next's patched pushState adds its router state itself,
  // and skips syncing its router if handed a state that already carries it.
  window.history.pushState({ mmProject: true }, "", url)
  set(slug)
}

export function closeProject() {
  // Opened from this page: step back, so the back button never reopens it.
  // Arrived on a shared link: drop the parameter in place.
  if (window.history.state?.mmProject) { window.history.back(); return }
  const url = new URL(window.location.href)
  url.searchParams.delete("project")
  window.history.replaceState({}, "", url)
  set(null)
}
