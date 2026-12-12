import * as THREE from "three"
import atlas from "@/content/atlas.json"

/**
 * The ribbon's band, outside React: geometry, shader and the per-frame
 * deformation. Three.js objects are mutated every frame, which React's
 * compiler rightly forbids on values a component holds, so the component
 * only calls methods on this.
 *
 * The work is a wide spiral of cards climbing a vertical axis, with the
 * camera close to its front: the cards nearest the viewer are big, the ones
 * round the back small. Scrolling turns the spiral and lifts the next project
 * up into the front. Every card shows its screenshot the right way round from
 * either side, and every card can be clicked. The camera is fixed: nothing
 * follows the pointer.
 *
 * The band is wound on the CPU, not in a vertex shader: R3F hit-tests the
 * geometry it holds, so a shader-only spiral would make hover and click land
 * on the flat band. ~5,400 vertices a frame is well under a millisecond, the
 * picture is the same, and the hit tests are exact.
 */

export type RibbonCard = { key: string; slug: string; project: number }
export type Tile = RibbonCard & { start: number; end: number; center: number; rect: number[] }

const H = 1.6                // card height
const TILE = H * 1.6         // a 16:10 card
const GAP_IN = 0.08          // between a project's own cards
const GAP_OUT = 0.32         // between projects
const END = 0.8              // empty band before the first card and after the last
const SEG_X = 600, SEG_Y = 8
const MAX = 24               // size of the shader's card arrays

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
const FRONT = 4.0
/** Lift the card in focus above the centre of the view, leaving the lower
 *  part of the frame to the turn underneath. */
const LIFT = 0.0
/** Where the camera sits on a wide screen. It never moves while scrolling:
 *  the spiral turns, the view holds. */
export const CAMERA_Z = RADIUS * COS_T + FRONT
/** At most this share of the view's width for a front card. On a tall screen
 *  (a phone) the camera backs off until the card fits, so only the middle of
 *  the spiral is on screen and its sides run off the edges. */
const FIT = 0.86
/** -1: what comes next waits below, and scrolling lifts it into the front. */
const CLIMB = -1

const VERTEX = /* glsl */ `
varying vec2 vUv;
varying float vDepth;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`

const FRAGMENT = /* glsl */ `
uniform sampler2D uAtlas;
uniform float uLength;
uniform int uCount;
uniform float uStart[${MAX}];
uniform float uEnd[${MAX}];
uniform vec4 uRect[${MAX}];
uniform float uColor[${MAX}];
uniform float uNear;
uniform float uFar;
varying vec2 vUv;
varying float vDepth;

void main() {
  float s = vUv.x * uLength;
  // A card seen from behind (round the back of the spiral) is read back to
  // front, so its screenshot is never mirrored. Arabic's mirrored spiral
  // needs nothing more: mirroring reverses the triangles' winding, so its
  // cards already come through here as seen from behind where they read
  // reversed.
  bool flip = !gl_FrontFacing;
  int hit = -1;
  vec2 uv = vec2(0.0);
  for (int i = 0; i < ${MAX}; i++) {
    if (i >= uCount) break;
    if (s >= uStart[i] && s < uEnd[i]) {
      float t = (s - uStart[i]) / (uEnd[i] - uStart[i]);
      if (flip) t = 1.0 - t;
      vec4 r = uRect[i];
      uv = vec2(r.x + t * r.z, 1.0 - (r.y + (1.0 - vUv.y) * r.w));
      hit = i;
    }
  }
  // Between cards there is nothing: they read as separate panels.
  if (hit < 0) discard;
  vec3 c = texture2D(uAtlas, uv).rgb;
  // Greyscale at 70% brightness until the card is the one in focus.
  float g = dot(c, vec3(0.2126, 0.7152, 0.0722)) * 0.7;
  vec3 color = mix(vec3(g), c, uColor[hit]);
  // Depth: the further round the back, the dimmer.
  color *= mix(1.0, 0.28, smoothstep(uNear, uFar, vDepth));
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}`

/** `mirror`: the Arabic site, where the spiral winds the other way. */
export function createBand(cards: RibbonCard[], mirror = false) {
  // Lay the cards along the band.
  const tiles: Tile[] = []
  let s = END
  cards.forEach((card, i) => {
    if (i > 0) s += cards[i - 1].project === card.project ? GAP_IN : GAP_OUT
    const rect = (atlas.tiles as Record<string, number[]>)[card.key]
    if (rect && tiles.length < MAX) tiles.push({ ...card, start: s, end: s + TILE, center: s + TILE / 2, rect })
    s += TILE
  })
  const length = s + END

  const geometry = new THREE.PlaneGeometry(length, H, SEG_X, SEG_Y)
  // Raycasting checks the bounding sphere first; the band moves every frame,
  // so give it one that always contains it.
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), length)

  const pos = geometry.attributes.position.array as Float32Array
  const uvs = geometry.attributes.uv.array as Float32Array
  const count = pos.length / 3
  const baseU = new Float32Array(count), baseY = new Float32Array(count)
  for (let i = 0; i < count; i++) { baseU[i] = uvs[i * 2]; baseY[i] = pos[i * 3 + 1] }

  const pad = (values: number[]) => Array.from({ length: MAX }, (_, i) => values[i] ?? 0)
  const colour = new Array<number>(MAX).fill(0)
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    side: THREE.DoubleSide,
    uniforms: {
      uAtlas: { value: null },
      uLength: { value: length },
      uCount: { value: tiles.length },
      uStart: { value: pad(tiles.map((t) => t.start)) },
      uEnd: { value: pad(tiles.map((t) => t.end)) },
      uRect: { value: Array.from({ length: MAX }, (_, i) => new THREE.Vector4(...(tiles[i]?.rect ?? [0, 0, 0, 0]))) },
      uColor: { value: colour },
      uNear: { value: FRONT },
      uFar: { value: FRONT + 2 * RADIUS },
    },
  })

  let smooth = 0

  return {
    geometry,
    material,

    setTexture(texture: THREE.Texture, anisotropy: number) {
      texture.colorSpace = THREE.SRGBColorSpace
      texture.anisotropy = anisotropy
      texture.needsUpdate = true
      material.uniforms.uAtlas.value = texture
    },

    /** Back the camera off on a narrow view so the front card fits its
     *  width, and keep the depth fade measured from that card. */
    fit(camera: THREE.PerspectiveCamera) {
      const across = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect
      const front = Math.max(FRONT, TILE / FIT / across)
      camera.position.z = RADIUS * COS_T + front
      material.uniforms.uNear.value = front
      material.uniforms.uFar.value = front + 2 * RADIUS
    },

    /** Advance one frame. Returns the index of the project in focus. */
    frame(progress: number, dt: number) {
      // Lenis already smooths the scroll; this only takes the edge off jumps.
      smooth += (progress - smooth) * (1 - Math.exp(-dt * 10))

      // The point of the band facing the camera: the first card's centre at
      // the top of the scroll, the last card's at the bottom.
      const focusAt = THREE.MathUtils.lerp(tiles[0].center, tiles[tiles.length - 1].center, smooth)

      for (let i = 0; i < count; i++) {
        // Angle round the spiral from the front, and the climb that goes
        // with it.
        // The spiral's path: angle round from the front, and the climb that
        // goes with it.
        const a = (baseU[i] * length - focusAt) / RADIUS
        const y0 = CLIMB * RISE * a
        const x0 = (mirror ? -1 : 1) * RADIUS * Math.sin(a)
        const z0 = RADIUS * Math.cos(a)
        // Tilt the path (about X) and lean it (about Z), then shift it so the
        // card in focus sits at the centre. Only the path turns: each card
        // keeps standing upright on it (baseY is added after), so the back of
        // the spiral drops away below without the cards in front leaning back.
        const y1 = y0 * COS_T - z0 * SIN_T
        const z1 = y0 * SIN_T + z0 * COS_T
        pos[i * 3] = x0 * COS_R - y1 * SIN_R - CENTRE_X
        pos[i * 3 + 1] = x0 * SIN_R + y1 * COS_R - CENTRE_Y + LIFT + baseY[i]
        pos[i * 3 + 2] = z1
      }
      geometry.attributes.position.needsUpdate = true

      // The card nearest the front fades to full colour over about 0.4s.
      let nearest = 0, best = Infinity
      tiles.forEach((t, i) => {
        const d = Math.abs(t.center - focusAt)
        if (d < best) { best = d; nearest = i }
      })
      const k = 1 - Math.exp(-dt / 0.13)
      for (let i = 0; i < tiles.length; i++) colour[i] += ((i === nearest ? 1 : 0) - colour[i]) * k
      return tiles[nearest].project
    },


    /** The card under a point of the band (its uv.x), if any. */
    tileAt(u: number) {
      const at = u * length
      return tiles.find((t) => at >= t.start && at < t.end) ?? null
    },

    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
