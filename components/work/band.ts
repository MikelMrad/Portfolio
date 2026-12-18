import * as THREE from "three"
import { FRONT, MAX, H, RADIUS, cameraZ, ease, focusAt, frontDistance, layoutTiles, wind, type RibbonCard } from "./spiral"

export { CAMERA_Z, type RibbonCard } from "./spiral"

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

const SEG_X = 600, SEG_Y = 8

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
  const { tiles, length } = layoutTiles(cards)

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

  // Starts where the scroll is, so a ribbon that loads mid-section lands on
  // its loader's outlines instead of turning from the first card.
  let smooth = -1
  const P = [0, 0, 0]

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
      const front = frontDistance(camera.aspect)
      camera.position.z = cameraZ(front)
      material.uniforms.uNear.value = front
      material.uniforms.uFar.value = front + 2 * RADIUS
    },

    /** Advance one frame. Returns the index of the project in focus. */
    frame(progress: number, dt: number) {
      smooth = smooth < 0 ? progress : ease(smooth, progress, dt)
      const focus = focusAt(tiles, smooth)
      for (let i = 0; i < count; i++) {
        wind(baseU[i] * length, baseY[i], focus, mirror, P)
        pos[i * 3] = P[0]
        pos[i * 3 + 1] = P[1]
        pos[i * 3 + 2] = P[2]
      }
      geometry.attributes.position.needsUpdate = true

      // The card nearest the front fades to full colour over about 0.4s.
      let nearest = 0, best = Infinity
      tiles.forEach((t, i) => {
        const d = Math.abs(t.center - focus)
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
