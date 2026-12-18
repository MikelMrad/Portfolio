"use client"
import { Suspense, use, useEffect, useEffectEvent, useRef, useState, type RefObject } from "react"
import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from "@react-three/fiber"
import { TextureLoader, type PerspectiveCamera } from "three"
import { CAMERA_Z, createBand, type RibbonCard } from "./band"
import { loadAtlas } from "./loading"

export type { RibbonCard }

/**
 * The work ribbon (docs/brief.md, Work ribbon): a spiral of project
 * screenshots that turns and climbs as the visitor scrolls. Loaded with
 * next/dynamic (after the intro on a desktop, on the first scroll on a phone).
 * The band itself is in band.ts.
 */
type Props = {
  cards: RibbonCard[]
  /** Scroll progress through the pinned section, 0 to 1. */
  progress: RefObject<number>
  /** False while off screen or under the project overlay: the loop stops. */
  live: boolean
  /** Arabic: the band travels left to right. */
  mirror: boolean
  onFocus: (project: number) => void
  onHover: (hit: { slug: string; x: number; y: number } | null) => void
  onOpen: (slug: string) => void
  /** The atlas is on the GPU: the canvas can fade in. */
  onReady: () => void
}

export default function Ribbon(props: Props) {
  return (
    <Canvas
      camera={{ fov: 50, position: [0, 0, CAMERA_Z], near: 0.1, far: 100 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={props.live ? "always" : "never"}
      style={{ position: "absolute", inset: 0 }}
    >
      <Suspense fallback={null}>
        <Band {...props} />
      </Suspense>
    </Canvas>
  )
}

function Band({ cards, progress, mirror, onFocus, onHover, onOpen, onReady }: Props) {
  // The atlas comes through loading.ts, which counts its bytes for the loader.
  const texture = useLoader(TextureLoader, use(loadAtlas()))
  const gl = useThree((s) => s.gl)
  const [band] = useState(() => createBand(cards, mirror))
  const focused = useRef(-1)

  // An effect event: a new onReady must not rerun the upload below, which
  // re-sends the whole 4096px atlas to the GPU (~100ms) every time it runs.
  const ready = useEffectEvent(onReady)
  useEffect(() => {
    band.setTexture(texture, gl.capabilities.getMaxAnisotropy())
    // Upload now rather than on the first frame, so the fade-in never hitches.
    gl.initTexture(texture)
    ready()
  }, [band, texture, gl])
  useEffect(() => () => band.dispose(), [band])

  useFrame((state, dt) => {
    band.fit(state.camera as PerspectiveCamera)
    const project = band.frame(progress.current ?? 0, dt)
    if (project !== focused.current) {
      focused.current = project
      onFocus(project)
    }
  })

  const tileAt = (e: ThreeEvent<PointerEvent | MouseEvent>) => (e.uv ? band.tileAt(e.uv.x) : null)

  return (
    <mesh
      geometry={band.geometry}
      material={band.material}
      onPointerMove={(e) => {
        e.stopPropagation()
        const t = tileAt(e)
        onHover(t ? { slug: t.slug, x: e.nativeEvent.clientX, y: e.nativeEvent.clientY } : null)
      }}
      onPointerOut={() => onHover(null)}
      onClick={(e) => {
        e.stopPropagation()
        const t = tileAt(e)
        if (t) onOpen(t.slug)
      }}
    />
  )
}
