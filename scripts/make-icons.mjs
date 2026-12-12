// Draws the favicon set from the Monoline's geometry (docs/brief.md, Logo):
// app/favicon.ico (16 + 32), app/icon.svg, app/apple-icon.png (180) and
// public/icon-512.png. Run after changing the mark: node scripts/make-icons.mjs
import sharp from "sharp"
import fs from "node:fs/promises"

const POINTS = "2,70 2,2 31,52 60,2 89,52 118,2 118,70"
const BG = "#0B0B0B", INK = "#ECE7DF", ACCENT = "#B79CFF"

/** The mark centred in a square. The stroke scales with the viewBox, so each
 *  size sets its own: thicker as the icon gets smaller. */
function svg({ size, stroke, dot, pad }) {
  const side = (120 + stroke) / (1 - 2 * pad)
  const x = 60 - side / 2, y = 36 - side / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${x} ${y} ${side} ${side}">`
    + `<rect x="${x}" y="${y}" width="${side}" height="${side}" fill="${BG}"/>`
    + `<polyline points="${POINTS}" fill="none" stroke="${INK}" stroke-width="${stroke}" stroke-linejoin="round" stroke-linecap="round"/>`
    + `<circle cx="60" cy="64" r="${dot}" fill="${ACCENT}"/></svg>`
}

const png = (spec) => sharp(Buffer.from(svg(spec))).png().toBuffer()

/** An .ico is a tiny header plus embedded PNGs. */
function ico(images) {
  const head = Buffer.alloc(6)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(images.length, 4)
  let offset = 6 + 16 * images.length
  const dir = images.map(({ size, data }) => {
    const e = Buffer.alloc(16)
    e.writeUInt8(size, 0); e.writeUInt8(size, 1)
    e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6)
    e.writeUInt32LE(data.length, 8); e.writeUInt32LE(offset, 12)
    offset += data.length
    return e
  })
  return Buffer.concat([head, ...dir, ...images.map((i) => i.data)])
}

const S16 = { size: 16, stroke: 12, dot: 7, pad: 0.06 }
const S32 = { size: 32, stroke: 9, dot: 7, pad: 0.1 }

await fs.writeFile("app/favicon.ico", ico([{ size: 16, data: await png(S16) }, { size: 32, data: await png(S32) }]))
await fs.writeFile("app/icon.svg", svg(S32))
await fs.writeFile("app/apple-icon.png", await png({ size: 180, stroke: 5, dot: 5, pad: 0.2 }))
await fs.writeFile("public/icon-512.png", await png({ size: 512, stroke: 3.5, dot: 4, pad: 0.22 }))
console.log("icons written")
