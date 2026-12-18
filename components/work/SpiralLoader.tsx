"use client"
import { useEffect, useRef, useState, type RefObject } from "react"
import { styled } from "@mui/material/styles"
import { useTranslations } from "next-intl"
import { TYPE, tone } from "@/theme/theme"
import { loadProgress } from "./loading"
import { FOV, H, RADIUS, cameraZ, ease, focusAt, frontDistance, layoutTiles, wind, type RibbonCard } from "./spiral"

type Props = {
  cards: RibbonCard[]
  progress: RefObject<number>
  mirror: boolean
  /** On screen: follow the scroll. Off screen it holds still. */
  live: boolean
  /** The ribbon is on the GPU: show 100% and fade out. */
  ready: boolean
}

/** Points along each card edge: the cards curve round the spiral. */
const STEPS = 12
const NS = "http://www.w3.org/2000/svg"

/**
 * The ribbon's loader: its cards as hairline outlines, wound by the same
 * spiral (spiral.ts) and turning with the scroll, with a light passing over
 * them and the real download progress in the card in focus. The canvas fades in over it
 * as it fades out, so the screenshots land on their outlines.
 *
 * The outlines are drawn outside React: they change every frame.
 */
export function SpiralLoader({ cards, progress, mirror, live, ready }: Props) {
  const t = useTranslations("work")
  const [tiles] = useState(() => layoutTiles(cards).tiles)
  const [gone, setGone] = useState(false)
  const layer = useRef<SVGGElement>(null)
  const label = useRef<HTMLParagraphElement>(null)
  const percent = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const g = layer.current, svg = g?.ownerSVGElement, text = label.current, num = percent.current
    if (!g || !svg || !text || !num) return

    // One group per card, made once: a filled outline (so nearer cards hide
    // the ones behind) and the same outline again under the passing light.
    if (!g.childElementCount) {
      for (let i = 0; i < tiles.length; i++) {
        const card = document.createElementNS(NS, "g")
        card.dataset.i = String(i)
        const base = document.createElementNS(NS, "path")
        base.setAttribute("class", "base")
        const glow = document.createElementNS(NS, "path")
        glow.setAttribute("class", "glow")
        glow.setAttribute("mask", "url(#spiral-sweep)")
        card.append(base, glow)
        g.append(card)
      }
    }
    const groups = Array.from(g.children) as SVGGElement[]
    const byTile = tiles.map((_, i) => groups.find((el) => el.dataset.i === String(i))!)

    const P = [0, 0, 0]
    const depth = new Array<number>(tiles.length).fill(0)
    let w = 0, h = 0, last = 0, raf = 0
    let smooth = progress.current ?? 0
    let shown = loadProgress()

    const draw = (dt: number) => {
      if (!w || !h) return
      smooth = ease(smooth, progress.current ?? 0, dt)
      const focus = focusAt(tiles, smooth)
      const front = frontDistance(w / h)
      const cz = cameraZ(front)
      // Pixels per unit at distance 1, for the same camera as the canvas.
      const k = h / 2 / Math.tan((FOV / 2) * (Math.PI / 180))
      const point = (s: number, y: number) => {
        wind(s, y, focus, mirror, P)
        const d = cz - P[2]
        return `${(w / 2 + (P[0] / d) * k).toFixed(1)},${(h / 2 - (P[1] / d) * k).toFixed(1)}`
      }

      tiles.forEach((tile, i) => {
        const pts: string[] = []
        for (let j = 0; j <= STEPS; j++) pts.push(point(tile.start + ((tile.end - tile.start) * j) / STEPS, H / 2))
        for (let j = STEPS; j >= 0; j--) pts.push(point(tile.start + ((tile.end - tile.start) * j) / STEPS, -H / 2))
        const d = `M${pts.join("L")}Z`
        const el = byTile[i]
        el.firstElementChild!.setAttribute("d", d)
        el.lastElementChild!.setAttribute("d", d)
        // Dimmer the further round the back, as the shader does.
        wind(tile.center, 0, focus, mirror, P)
        depth[i] = cz - P[2]
        el.setAttribute("stroke-opacity", (1 - 0.72 * smoothstep(front, front + 2 * RADIUS, depth[i])).toFixed(3))
      })
      // Furthest first, so nearer cards cover the ones behind them.
      const order = tiles.map((_, i) => i).sort((a, b) => depth[b] - depth[a])
      if (order.some((i, n) => g.children[n] !== byTile[i])) order.forEach((i) => g.append(byTile[i]))

      // The label sits in the middle of the empty card in focus.
      wind(focus, 0, focus, mirror, P)
      text.style.top = `${h / 2 - (P[1] / (cz - P[2])) * k}px`

      // Never 100% until the screenshots are on the GPU.
      const target = ready ? 1 : Math.min(loadProgress(), 0.99)
      shown = dt ? shown + (target - shown) * (1 - Math.exp(-dt * 4)) : target
      const value = `${Math.round(shown * 100)}%`
      if (num.textContent !== value) num.textContent = value
    }

    const resize = () => {
      w = svg.clientWidth
      h = svg.clientHeight
      draw(0)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(svg)
    resize()

    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.1) : 0
      last = now
      draw(dt)
      raf = requestAnimationFrame(tick)
    }
    if (live && !ready) raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
    }
  }, [tiles, progress, mirror, live, ready])

  if (gone) return null
  return (
    <Root aria-hidden onTransitionEnd={(e) => { if (ready && e.target === e.currentTarget) setGone(true) }}>
      <svg width="100%" height="100%">
        <defs>
          <linearGradient id="spiral-light">
            <stop offset="0.35" stopColor="#000" />
            <stop offset="0.5" stopColor="#fff" />
            <stop offset="0.65" stopColor="#000" />
            <animateTransform
              attributeName="gradientTransform" type="translate" from="-0.7 0" to="0.7 0"
              dur="2.4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines="0.45 0 0.55 1"
            />
          </linearGradient>
          <mask id="spiral-sweep" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <rect width="100%" height="100%" fill="url(#spiral-light)" />
          </mask>
        </defs>
        <g ref={layer} />
      </svg>
      <Label ref={label}>
        {t("loading")} · <span ref={percent} dir="ltr">0%</span>
      </Label>
    </Root>
  )
}

const smoothstep = (a: number, b: number, x: number) => {
  const v = Math.min(Math.max((x - a) / (b - a), 0), 1)
  return v * v * (3 - 2 * v)
}

const Root = styled("div")({
  position: "absolute", inset: 0, pointerEvents: "none",
  transition: "opacity 600ms ease",
  "[data-ready] > &": { opacity: 0 },
  "& svg": { position: "absolute", inset: 0, display: "block" },
  "& .base": { fill: tone("bg"), stroke: tone("line"), strokeWidth: 1 },
  "& .glow": { fill: "none", stroke: tone("inkSubtle"), strokeWidth: 1 },
})

const Label = styled("p")({
  ...TYPE.label, position: "absolute", insetInline: 0, margin: 0, transform: "translateY(-50%)",
  textAlign: "center", color: tone("inkSubtle"),
})
