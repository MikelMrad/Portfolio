import atlas from "@/content/atlas.json"

/**
 * How far the ribbon has loaded, for its loader: the 3D chunk (about a third
 * of the bytes, counted when it arrives) and the atlas (the rest, counted as
 * it streams in). The atlas is fetched here and handed to the texture loader
 * as a blob URL, so it is downloaded once.
 */
const CHUNK = 0.35
let chunk = false
let received = 0
let total = 0
let url: Promise<string> | null = null

/** 0 to 1. */
export const loadProgress = () => (chunk ? CHUNK : 0) + (1 - CHUNK) * (total ? Math.min(received / total, 1) : 0)

export function chunkLoaded() {
  chunk = true
}

/** Starts the atlas download (once) and resolves to a URL for it. If the
 *  stream fails, the texture loader fetches the file itself. */
export function loadAtlas() {
  url ??= fetchAtlas().catch(() => atlas.src)
  return url
}

async function fetchAtlas() {
  const res = await fetch(atlas.src, { priority: "low" })
  if (!res.ok || !res.body) throw new Error(`atlas: ${res.status}`)
  total = Number(res.headers.get("content-length")) || 0
  const parts: Uint8Array[] = []
  const reader = res.body.getReader()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    parts.push(value)
    received += value.length
  }
  received = total = 1
  return URL.createObjectURL(new Blob(parts as BlobPart[], { type: "image/webp" }))
}
