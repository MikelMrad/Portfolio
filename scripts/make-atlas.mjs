// Packs every ribbon card into one texture: public/work/atlas.webp, plus
// content/atlas.json mapping "<slug>:<kind>" to its rect (0..1, from the top
// left). The ribbon looks cards up by slug and kind, so the order here never
// has to match content/projects.ts. Run after changing a card image:
// node scripts/make-atlas.mjs
import sharp from "sharp"
import fs from "node:fs/promises"

/** The ribbon's cards per project. Uncle J has no phone shot yet, and its
 *  placeholder must never reach the ribbon. */
const CARDS = {
  "sylys-group": ["desktop", "mobile"],
  "bayt-baytouti": ["desktop", "mobile"],
  "brand-atelier": ["desktop", "mobile"],
  "cynthia-nahra": ["desktop", "mobile"],
  vinylized: ["desktop", "mobile"],
  "the-outlets": ["desktop", "mobile"],
  "uncle-j-nutrition": ["desktop"],
}

const TILE_W = 1024, TILE_H = 640, COLS = 4 // 16:10 tiles, a 4096-wide sheet
const keys = Object.entries(CARDS).flatMap(([slug, kinds]) => kinds.map((kind) => `${slug}:${kind}`))
const rows = Math.ceil(keys.length / COLS)
const W = COLS * TILE_W, H = rows * TILE_H

const tiles = {}
const comps = []
for (const [i, key] of keys.entries()) {
  const [slug, kind] = key.split(":")
  const left = (i % COLS) * TILE_W, top = Math.floor(i / COLS) * TILE_H
  comps.push({ input: await sharp(`public/work/${slug}/${kind}.webp`).resize(TILE_W, TILE_H).toBuffer(), left, top })
  tiles[key] = [left / W, top / H, TILE_W / W, TILE_H / H]
}

await sharp({ create: { width: W, height: H, channels: 3, background: "#131313" } })
  .composite(comps).webp({ quality: 82 }).toFile("public/work/atlas.webp")
await fs.writeFile("content/atlas.json", JSON.stringify({ src: "/work/atlas.webp", width: W, height: H, tiles }, null, 2) + "\n")
console.log(`atlas ${W}x${H}, ${keys.length} tiles`)
