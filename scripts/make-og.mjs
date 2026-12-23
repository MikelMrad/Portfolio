// The link preview of each project page: its desktop shot as a 1200x630 JPEG,
// public/work/<slug>/og.jpg (some apps can't show a WebP preview). Run after
// changing a desktop.webp: node scripts/make-og.mjs
import sharp from "sharp"
import fs from "node:fs/promises"

const dirs = (await fs.readdir("public/work", { withFileTypes: true })).filter((d) => d.isDirectory())
await Promise.all(dirs.map(({ name }) =>
  sharp(`public/work/${name}/desktop.webp`).resize(1200, 630, { position: "top" }).jpeg({ quality: 80, mozjpeg: true }).toFile(`public/work/${name}/og.jpg`)))
console.log(`${dirs.length} previews`)
