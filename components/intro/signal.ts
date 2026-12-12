/**
 * Two cues from the intro:
 *
 * - the hero cue, 1.7s in, while the curtains are still parting: the hero
 *   copy starts entering;
 * - intro done, when the overlay is gone: heavy work that must not compete
 *   with the intro (the ribbon's 3D chunk) may start.
 *
 * When the intro is skipped both cues have already been given: a late
 * subscriber is called straight away.
 */
const skipped = () => document.documentElement.getAttribute("data-intro") === "skip"

function cue() {
  let fired = false
  const waiting = new Set<() => void>()
  return {
    given: () => fired || skipped(),
    fire() {
      fired = true
      waiting.forEach((cb) => cb())
      waiting.clear()
    },
    on(cb: () => void): () => void {
      if (fired || skipped()) { cb(); return () => {} }
      waiting.add(cb)
      return () => { waiting.delete(cb) }
    },
  }
}

const hero = cue()
const done = cue()

export const cueHero = hero.fire
export const onHeroCue = hero.on
export const introDone = done.fire
export const onIntroDone = done.on
export const isIntroDone = done.given
