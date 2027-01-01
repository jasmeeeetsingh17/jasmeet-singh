// The 3D scenes below the hero. They share one renderer, which draws each visible scene in turn
// and copies the result to that scene's own canvas. Scenes off screen cost nothing.
import {
  ACESFilmicToneMapping, BoxGeometry, InstancedMesh, MeshStandardMaterial, Object3D, PerspectiveCamera, NoToneMapping,
  PCFShadowMap, Raycaster, Scene, type Texture, Vector2, WebGLRenderer,
} from 'three'
import { disposeAll } from './dispose'
import { screen } from './screen'
import { ACCENT, castShadows, keyLight, prepare, studio } from './look'

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const follow = (dt: number, speed: number) => 1 - Math.exp(-dt * speed)

// What each scene needs to be told.
export type SceneOptions = {
  screen: { image: string }
  wave: Record<string, never>
}
export type SceneKind = keyof SceneOptions
type Common = { still?: boolean; onPick?: (id: string) => void }
type Tick = { dt: number; time: number; pointer: Vector2; progress: number }
export type Built = {
  update: (tick: Tick) => void
  fit?: (aspect: number) => void
  set?: (value: string) => void
  drag?: (dx: number, dy: number) => void
  targets?: Object3D[]
  hover?: (id: string | null) => void
  tap?: (id: string | null, x: number) => void
}
export type Builder<K extends SceneKind> = (scene: Scene, camera: PerspectiveCamera, options: SceneOptions[K] & Common & { narrow: boolean }, redraw: () => void) => Built
type Kinds = { [K in SceneKind]: Builder<K> }
type Item = {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  scene: Scene
  camera: PerspectiveCamera
  pointer: Vector2
  visible: boolean
  still: boolean
  flat: boolean // drawn in plain colours, to match the section around it
  update: Built['update']
}
export type Mounted = { set: (value: string) => void; destroy: () => void }

/* Shared renderer */

let gl: WebGLRenderer | null = null
let env: Texture | null = null
let frame = 0
let last = 0
let time = 0
let full = { w: 0, h: 0 }
const items = new Set<Item>()

function start() {
  if (gl) return
  const r = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' })
  r.debug.checkShaderErrors = process.env.NODE_ENV !== 'production' // checking makes the page wait
  env = studio(r)
  r.toneMappingExposure = 1.1
  r.shadowMap.enabled = true
  r.shadowMap.type = PCFShadowMap
  r.setScissorTest(true)
  gl = r
  document.addEventListener('visibilitychange', wake)
}

function render(item: Item) {
  const { canvas, ctx, scene, camera } = item
  const { width: w, height: h } = canvas
  if (!gl || !w || !h) return
  if (w > full.w || h > full.h) {
    full = { w: Math.max(w, full.w), h: Math.max(h, full.h) }
    gl.setSize(full.w, full.h, false)
  }
  gl.setViewport(0, 0, w, h)
  gl.setScissor(0, 0, w, h)
  gl.toneMapping = item.flat ? NoToneMapping : ACESFilmicToneMapping
  gl.render(scene, camera)
  ctx.clearRect(0, 0, w, h)
  ctx.drawImage(gl.domElement, 0, full.h - h, w, h, 0, 0, w, h)
}

// How far a scene has scrolled into view: 0 as its top appears, 1 once it is centred.
function progress(canvas: HTMLCanvasElement) {
  const r = canvas.getBoundingClientRect()
  return clamp((window.innerHeight - r.top) / ((window.innerHeight + r.height) / 2), 0, 1)
}

function step(item: Item, dt: number) {
  item.update({ dt, time, pointer: item.pointer, progress: item.still ? 1 : progress(item.canvas) })
  render(item)
}

function loop(now: number) {
  const active = [...items].filter((i) => i.visible && !i.still)
  if (!active.length || document.hidden) { frame = 0; return }
  frame = requestAnimationFrame(loop)
  // A frame's timestamp can be a little older than `last`, so never step backwards.
  const dt = clamp((now - last) / 1000 || 0.016, 0, 0.05)
  last = now
  time += dt
  active.forEach((i) => step(i, dt))
}

function wake() {
  if (!frame && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(loop) }
}

// Draws a scene into `canvas`. Returns { set, destroy }. Throws if WebGL is unavailable.
export async function mountScene<K extends SceneKind>(canvas: HTMLCanvasElement, kind: K, options: SceneOptions[K] & Common): Promise<Mounted> {
  start()
  await document.fonts?.load('600 48px "Archivo Variable"').catch(() => {})
  const scene = new Scene()
  scene.environment = env
  const narrow = canvas.clientWidth < 700
  const flat = kind === 'wave'
  if (flat) scene.environmentIntensity = 0.7
  const key = keyLight(2.2, 5, narrow ? 1024 : 2048)
  key.castShadow = !flat
  scene.add(key)
  const camera = new PerspectiveCamera(28, 1, 0.1, 100)
  const item: Item = { canvas, scene, camera, ctx: canvas.getContext('2d')!, pointer: new Vector2(), visible: false, still: !!options.still, flat, update: () => {} }
  const built = kinds[kind](scene, camera, Object.assign({ narrow }, options), () => { if (item.still) step(item, 1) })
  item.update = built.update
  if (!flat) castShadows(scene)
  gl!.toneMapping = flat ? NoToneMapping : ACESFilmicToneMapping
  await prepare(gl!, scene, camera)
  items.add(item)

  const ray = new Raycaster()
  const pick = (e: PointerEvent): string | null => {
    if (!built.targets) return null
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera)
    let o: Object3D | null = ray.intersectObjects(built.targets, true)[0]?.object ?? null
    while (o && !o.userData.id) o = o.parent
    return o?.userData.id ?? null
  }
  let down: { x: number; y: number; px: number; py: number } | null = null
  const onMove = (e: PointerEvent) => {
    if (!item.visible) return
    const r = canvas.getBoundingClientRect()
    item.pointer.set(clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1.5, 1.5), clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1.5, 1.5))
    if (down) { built.drag?.(e.clientX - down.px, e.clientY - down.py); down.px = e.clientX; down.py = e.clientY } else if (built.targets && e.pointerType === 'mouse') {
      const id = e.target === canvas ? pick(e) : null
      canvas.style.cursor = id ? 'pointer' : built.drag ? 'grab' : 'default'
      built.hover?.(id)
    }
    if (item.still) step(item, 1)
  }
  const onDown = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    item.pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1
    down = { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY }
  }
  const onUp = (e: PointerEvent) => {
    if (down && e.type === 'pointerup' && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) {
      const id = pick(e)
      built.tap?.(id, item.pointer.x)
      if (id) options.onPick?.(id)
      if (item.still) step(item, 1)
    }
    down = null
  }
  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    const dpr = Math.min(window.devicePixelRatio || 1, w < 700 ? 1.75 : 2)
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    camera.aspect = w / h
    built.fit?.(w / h)
    camera.updateProjectionMatrix()
    step(item, item.still ? 1 : 0.001)
  }
  const sized = new ResizeObserver(resize)
  sized.observe(canvas)
  const seen = new IntersectionObserver(([e]) => { item.visible = e.isIntersecting; wake() }, { rootMargin: '80px' })
  seen.observe(canvas)
  window.addEventListener('pointermove', onMove, { passive: true })
  canvas.addEventListener('pointerdown', onDown)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onUp)
  resize()

  return {
    set(value) { built.set?.(value); if (item.still) step(item, 1) },
    destroy() {
      items.delete(item)
      sized.disconnect()
      seen.disconnect()
      window.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      disposeAll(scene)
    },
  }
}

/* Scenes */

const kinds: Kinds = {
  screen,

  // A field of blocks that ripples, and rises under the pointer.
  wave(scene, camera) {
    const most = 201
    const rows = 12
    // Enough columns to cross the whole screen; past 200 they get wider instead.
    let cols = 57
    let wide = 0.5
    const blocks = new InstancedMesh(new BoxGeometry(0.46, 1, 0.46), new MeshStandardMaterial({ color: ACCENT, roughness: 0.55, metalness: 0.1, emissive: ACCENT, emissiveIntensity: 0.42 }), most * rows)
    blocks.frustumCulled = false
    scene.add(blocks)
    const o = new Object3D()
    const at = new Vector2()
    let reach = 10
    const ripples: { x: number; age: number }[] = []
    return {
      tap(_, x) { ripples.push({ x: x * reach, age: 0 }); if (ripples.length > 4) ripples.shift() },
      fit(aspect) {
        camera.position.set(0, 3.4, 11)
        camera.lookAt(0, 0.55, 0)
        reach = 11.5 * Math.tan((14 * Math.PI) / 180) * aspect
        const across = 2 * 15.5 * Math.tan((14 * Math.PI) / 180) * aspect
        cols = Math.min(most, Math.ceil(across / 0.5) + 2) | 1 // odd, so no gap faces the viewer head-on
        wide = Math.max(0.5, across / (most - 2))
        blocks.count = cols * rows
      },
      update({ dt, time: t, pointer }) {
        at.lerp(pointer, follow(dt, 4))
        const px = at.x * reach
        ripples.forEach((r) => { r.age += dt })
        while (ripples[0]?.age > 3) ripples.shift()
        for (let i = 0; i < cols * rows; i++) {
          const x = ((i % cols) - (cols - 1) / 2) * wide
          const z = (Math.floor(i / cols) - rows + 5) * 0.5
          const near = Math.exp(-((x - px) ** 2 + (z + 0.5) ** 2) / 3.2)
          let ring = 0
          for (const r of ripples) {
            const d = Math.hypot(x - r.x, z + 0.5) - r.age * 5
            ring += Math.exp(-d * d * 2.2) * 1.3 * Math.max(0, 1 - r.age / 3)
          }
          const h = ring + 0.75 + Math.sin(x * 0.7 + t * 0.9) * 0.28 + Math.cos(z * 0.9 - t * 0.7 + x * 0.25) * 0.24 + near * 1.15
          // Blocks reach below the canvas so they meet the section underneath.
          o.position.set(x, (h - 4) / 2 - 1.2, z)
          o.scale.set(wide * 2, h + 4, 1)
          o.updateMatrix()
          blocks.setMatrixAt(i, o.matrix)
        }
        blocks.instanceMatrix.needsUpdate = true
      },
    }
  },
}
