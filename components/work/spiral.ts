import atlas from "@/content/atlas.json"

/**
 * The spiral's shape, without three.js: where the cards sit along the band
 * and where a point of the band lands for a given scroll. band.ts winds the
 * WebGL band with it, and SpiralLoader draws the same cards as outlines while
 * that band loads, so the real cards land exactly on them. Tune the spiral
 * with the constants here.
 */

export type RibbonCard = { key: string; slug: string; project: number }
export type Tile = RibbonCard & { start: number; end: number; center: number; rect: number[] }

export const H = 1.6         // card height
const TILE = H * 1.6         // a 16:10 card
const GAP_IN = 0.08          // between a project's own cards
const GAP_OUT = 0.32         // between projects
const END = 0.8              // empty band before the first card and after the last
/** Size of the shader's card arrays. */
export const MAX = 24

export const RADIUS = 4.5
const PITCH = H + 3.7        // climb per turn: a card's height plus clear air
const RISE = PITCH / (2 * Math.PI)
const TILT = 0  // radians: the path seen from below: the near turn rides high, the back of the spiral drops away underneath
const ROLL = 0.1  // radians: the path leans, so the back of the spiral climbs to the right
const SIN_T = Math.sin(TILT), COS_T = Math.cos(TILT)
const SIN_R = Math.sin(ROLL), COS_R = Math.cos(ROLL)
// The focused point (a = 0, y = 0) after the tilt and roll, which the winding
// subtracts so that card lands at the centre of the view.
const CENTRE_X = -(-RADIUS * SIN_T) * SIN_R
const CENTRE_Y = (-RADIUS * SIN_T) * COS_R

/** Camera distance in front of the focused card: close, so a front card is
 *  about a third of the width and the ones round the back far smaller. */
export const FRONT = 4.0
/** Lift the card in focus above the centre of the view, leaving the lower
 *  part of the frame to the turn underneath. */
const LIFT = 0.0
/** The camera's vertical field of view, in degrees. */
export const FOV = 50
/** Where the camera sits on a wide screen. It never moves while scrolling:
 *  the spiral turns, the view holds. */
export const CAMERA_Z = RADIUS * COS_T + FRONT
/** At most this share of the view's width for a front card. On a tall screen
 *  (a phone) the camera backs off until the card fits, so only the middle of
 *  the spiral is on screen and its sides run off the edges. */
const FIT = 0.86
/** -1: what comes next waits below, and scrolling lifts it into the front. */
const CLIMB = -1

/** Lays the cards along the band. */
export function layoutTiles(cards: RibbonCard[]) {
  const tiles: Tile[] = []
  let s = END
  cards.forEach((card, i) => {
    if (i > 0) s += cards[i - 1].project === card.project ? GAP_IN : GAP_OUT
    const rect = (atlas.tiles as Record<string, number[]>)[card.key]
    if (rect && tiles.length < MAX) tiles.push({ ...card, start: s, end: s + TILE, center: s + TILE / 2, rect })
    s += TILE
  })
  return { tiles, length: s + END }
}

/** Where each project sits in the pinned scroll, 0 to 1: `at` brings its first
 *  card to the front, `from` and `to` bound the stretch where it is in focus. */
export function projectStops(cards: RibbonCard[]) {
  const { tiles } = layoutTiles(cards)
  const first = tiles[0].center, span = tiles[tiles.length - 1].center - first
  const p = (s: number) => (s - first) / span
  const stops: { at: number; from: number; to: number }[] = []
  tiles.forEach((tile, i) => {
    if (i > 0 && tiles[i - 1].project === tile.project) return
    const from = i === 0 ? 0 : p((tiles[i - 1].center + tile.center) / 2)
    if (stops.length) stops[stops.length - 1].to = from
    stops.push({ at: p(tile.center), from, to: 1 })
  })
  return stops
}

/** The camera's distance from the front card for a view of this aspect: it
 *  backs off on a narrow view until the card fits the width. */
export function frontDistance(aspect: number) {
  const across = 2 * Math.tan((FOV / 2) * (Math.PI / 180)) * aspect
  return Math.max(FRONT, TILE / FIT / across)
}

/** The camera's z for that distance. */
export const cameraZ = (front: number) => RADIUS * COS_T + front

/** Lenis already smooths the scroll; this only takes the edge off jumps. */
export const ease = (smooth: number, progress: number, dt: number) => smooth + (progress - smooth) * (1 - Math.exp(-dt * 10))

/** The point of the band facing the camera: the first card's centre at the
 *  top of the scroll, the last card's at the bottom. */
export const focusAt = (tiles: Tile[], smooth: number) =>
  tiles[0].center + (tiles[tiles.length - 1].center - tiles[0].center) * smooth

/** Winds the point `s` along the band, `y` up its height, into `out` (x, y, z). */
export function wind(s: number, y: number, focus: number, mirror: boolean, out: number[]) {
  // The spiral's path: angle round from the front, and the climb that goes
  // with it.
  const a = (s - focus) / RADIUS
  const y0 = CLIMB * RISE * a
  const x0 = RADIUS * Math.sin(a)
  const z0 = RADIUS * Math.cos(a)
  // Tilt the path (about X) and lean it (about Z), then shift it so the card
  // in focus sits at the centre. Only the path turns: each card keeps standing
  // upright on it (y is added after), so the back of the spiral drops away
  // below without the cards in front leaning back.
  const y1 = y0 * COS_T - z0 * SIN_T
  const z1 = y0 * SIN_T + z0 * COS_T
  // Arabic is the exact mirror image, lean included, so the composition (and
  // the empty corner the caption sits in) flips with it.
  out[0] = (mirror ? -1 : 1) * (x0 * COS_R - y1 * SIN_R - CENTRE_X)
  out[1] = x0 * SIN_R + y1 * COS_R - CENTRE_Y + LIFT + y
  out[2] = z1
}
