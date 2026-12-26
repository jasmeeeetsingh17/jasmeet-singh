// The 3D scenes below the hero. They share one renderer, which draws each visible scene in turn
// and copies the result to that scene's own canvas. Scenes off screen cost nothing.
import {
  ACESFilmicToneMapping, AdditiveBlending, BoxGeometry, CanvasTexture, CatmullRomCurve3, Color, CylinderGeometry, Group,
  IcosahedronGeometry, InstancedMesh, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  Object3D, PerspectiveCamera, NoToneMapping, PCFShadowMap, PlaneGeometry, PointLight, Quaternion, Raycaster, Scene, Sprite,
  SpriteMaterial, SRGBColorSpace, type Texture, TextureLoader, TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer, WireframeGeometry,
} from 'three'
import type { Certificate, Table } from '../data'
import type { Day } from '../live'
import { disposeAll } from './dispose'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ACCENT, castShadows, dark, hot, keyLight, metal, studio } from './look'

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const follow = (dt: number, speed: number) => 1 - Math.exp(-dt * speed)

// What each scene needs to be told.
export type SceneOptions = {
  laptop: { image: string; turn?: number }
  database: { tables: Table[] }
  globe: { skills: string[]; usable: string[] }
  city: { days: Day[] }
  certificates: { items: Certificate[] }
  wave: Record<string, never>
}
export type SceneKind = keyof SceneOptions
type Common = { still?: boolean; onPick?: (id: string) => void; onHover?: (index: number | null) => void }
type Tick = { dt: number; time: number; pointer: Vector2; progress: number }
type Built = {
  update: (tick: Tick) => void
  fit?: (aspect: number) => void
  set?: (value: string) => void
  drag?: (dx: number, dy: number) => void
  probe?: (ray: Raycaster) => number | null
  targets?: Object3D[]
  hover?: (id: string | null) => void
  tap?: (id: string | null, x: number) => void
}
type Kinds = { [K in SceneKind]: (scene: Scene, camera: PerspectiveCamera, options: SceneOptions[K] & Common & { narrow: boolean }, redraw: () => void) => Built }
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
  const key = keyLight(2.2, kind === 'city' ? 11 : 5, narrow ? 1024 : 2048)
  key.castShadow = !flat
  scene.add(key)
  const camera = new PerspectiveCamera(28, 1, 0.1, 100)
  const item: Item = { canvas, scene, camera, ctx: canvas.getContext('2d')!, pointer: new Vector2(), visible: false, still: !!options.still, flat, update: () => {} }
  const built = kinds[kind](scene, camera, Object.assign({ narrow }, options), () => { if (item.still) step(item, 1) })
  item.update = built.update
  if (!flat) castShadows(scene)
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
  // Scenes made of many blocks report the block under the pointer instead of a named object.
  const probe = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera)
    options.onHover?.(e.target === canvas ? built.probe?.(ray) ?? null : null)
  }
  let down: { x: number; y: number; px: number; py: number } | null = null
  const onMove = (e: PointerEvent) => {
    if (!item.visible) return
    const r = canvas.getBoundingClientRect()
    item.pointer.set(clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1.5, 1.5), clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1.5, 1.5))
    if (down) { built.drag?.(e.clientX - down.px, e.clientY - down.py); down.px = e.clientX; down.py = e.clientY } else if (built.targets && e.pointerType === 'mouse') {
      const id = e.target === canvas ? pick(e) : null
      canvas.style.cursor = id ? 'pointer' : 'grab'
      built.hover?.(id)
    }
    if (built.probe && e.pointerType === 'mouse') probe(e)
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
      if (built.probe) probe(e)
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

/* Helpers */

function glow(size: number, color = ACCENT) {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.25, 'rgba(255,255,255,.45)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  const s = new Sprite(new SpriteMaterial({ map: new CanvasTexture(c), color, blending: AdditiveBlending, depthWrite: false, transparent: true }))
  s.scale.setScalar(size)
  return s
}

// White text on a transparent card; the material colour tints it.
function word(text: string, height: number) {
  const c = document.createElement('canvas')
  const g = c.getContext('2d')!
  const font = '600 64px "Archivo Variable", system-ui, sans-serif'
  g.font = font
  c.width = Math.ceil(g.measureText(text).width) + 24
  c.height = 88
  g.font = font
  g.fillStyle = '#fff'
  g.textBaseline = 'middle'
  g.fillText(text, 12, 46)
  const map = new CanvasTexture(c)
  map.colorSpace = SRGBColorSpace
  const s = new Sprite(new SpriteMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }))
  s.userData.size = [(c.width / c.height) * height, height]
  s.scale.set((c.width / c.height) * height, height, 1)
  return s
}

// The printed face of a certificate plaque.
function plaque(c: Certificate, back: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = 1088
  canvas.height = 664
  const g = canvas.getContext('2d')!
  const shade = g.createLinearGradient(0, 0, 1088, 664)
  shade.addColorStop(0, '#262a33')
  shade.addColorStop(1, '#101217')
  g.fillStyle = shade
  g.fillRect(0, 0, 1088, 664)
  g.strokeStyle = ACCENT
  g.lineWidth = 3
  g.strokeRect(28, 28, 1032, 608)
  const type = (weight: number, size: number) => { g.font = `${weight} ${size}px "Archivo Variable", system-ui, sans-serif` }
  g.fillStyle = '#b6bcc7'
  type(500, 42)
  g.fillText(back ? 'Skills' : c.issuer, 84, 128)
  g.fillStyle = '#ffffff'
  type(800, back ? 84 : 74)
  const lines = back ? c.skills : wrap(g, c.name, 640)
  lines.forEach((l, i) => g.fillText(l, 84, (back ? 260 : 236) + i * (back ? 104 : 84)))
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 8
  return map
}

function wrap(g: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = []
  for (const w of text.split(' ')) {
    const last = lines[lines.length - 1]
    if (last && g.measureText(`${last} ${w}`).width <= width) lines[lines.length - 1] = `${last} ${w}`
    else lines.push(w)
  }
  return lines
}

/* Scenes */

const kinds: Kinds = {
  // A laptop that opens as it scrolls into view, with a real screenshot on its screen.
  laptop(scene, camera, { image, turn = -0.35, still }, redraw) {
    const body = new Group()
    scene.add(body)
    const base = new Mesh(new RoundedBoxGeometry(4.4, 0.16, 3, 4, 0.07), metal())
    base.position.y = -0.08
    body.add(base)
    const deck = new Mesh(new BoxGeometry(3.9, 0.012, 1.42), dark())
    deck.position.set(0, 0.002, -0.42)
    body.add(deck)
    const keys = new InstancedMesh(new RoundedBoxGeometry(0.235, 0.05, 0.225, 2, 0.02), new MeshStandardMaterial({ color: '#2b2f37', roughness: 0.6, metalness: 0.2 }), 70)
    const o = new Object3D()
    for (let i = 0; i < 70; i++) {
      o.position.set(((i % 14) - 6.5) * 0.27, 0.03, -0.96 + Math.floor(i / 14) * 0.27)
      o.updateMatrix()
      keys.setMatrixAt(i, o.matrix)
    }
    body.add(keys)
    const pad = new Mesh(new RoundedBoxGeometry(1.4, 0.012, 0.8, 2, 0.005), new MeshStandardMaterial({ color: '#4a505c', metalness: 0.6, roughness: 0.4 }))
    pad.position.set(0, 0.003, 0.88)
    body.add(pad)

    const lid = new Group()
    lid.position.set(0, 0.02, -1.47)
    body.add(lid)
    const shell = new Mesh(new RoundedBoxGeometry(4.4, 0.09, 2.86, 4, 0.04), metal())
    shell.position.set(0, 0.045, 1.43)
    lid.add(shell)
    const bezel = new Mesh(new PlaneGeometry(4.3, 2.76), new MeshBasicMaterial({ color: '#08090b' }))
    bezel.rotation.x = Math.PI / 2
    bezel.position.set(0, -0.002, 1.43)
    lid.add(bezel)
    const glass = new MeshBasicMaterial({ color: '#0b0c0f', toneMapped: false })
    const screen = new Mesh(new PlaneGeometry(4.1, 4.1 / 1.6), glass)
    screen.rotation.x = Math.PI / 2
    screen.position.set(0, -0.006, 1.45)
    lid.add(screen)
    const map = new TextureLoader().load(image, () => { glass.map = map; glass.needsUpdate = true; redraw() })
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 8

    const under = glow(7)
    under.position.set(0, -0.1, -2.4)
    under.material.opacity = 0.35
    scene.add(under)
    const lamp = new PointLight(ACCENT, 14, 8)
    lamp.position.set(-2.6, 0.8, -1.8)
    scene.add(lamp)

    camera.position.set(0, 2.5, 8)
    let open = still ? 1 : 0
    let shut = false
    let spin = 0
    body.userData.id = 'laptop'
    let rx = 0
    let ry = turn
    return {
      targets: [body],
      tap(id) { if (id) shut = !shut },
      drag(dx) { spin = clamp(spin + dx * 0.009, -2.4, 2.4) },
      fit() { camera.lookAt(0, 0.84, -0.5) },
      update({ dt, time: t, pointer, progress: p }) {
        const target = shut ? 0 : still ? 1 : clamp((p - 0.3) / 0.55, 0, 1)
        spin += (0 - spin) * follow(dt, 0.9)
        open += (target - open) * follow(dt, still ? 99 : 5)
        const ease = open * open * (3 - 2 * open)
        lid.rotation.x = -ease * 1.86
        glass.color.setScalar(glass.map ? clamp((ease - 0.35) * 2, 0.04, 1) : 0.05)
        rx += (pointer.y * 0.1 - rx) * follow(dt, 5)
        ry += (turn * (1.9 - ease * 0.9) + pointer.x * 0.28 - ry) * follow(dt, 5)
        body.rotation.set(rx, ry + spin, 0)
        body.position.y = Math.sin(t * 0.9) * 0.03
        lamp.intensity = 4 + ease * 12
      },
    }
  },

  // CampusFlow's tables as drums, joined by their foreign keys.
  database(scene, camera, { tables, still, narrow }) {
    const spots: Record<string, [number, number, number]> = { departments: [-3.3, 0.75, -0.3], subjects: [-1.75, -1.05, 0.7], classes: [0.25, 0.7, 0], enrollments: [3.2, 0.7, -0.2], user: [1.95, -1.05, 0.8] }
    const root = new Group()
    scene.add(root)
    const drum = new CylinderGeometry(0.5, 0.5, 0.2, 40)
    const seam = new TorusGeometry(0.5, 0.018, 8, 56)
    const nodes: Record<string, { g: Group; seams: MeshStandardMaterial; skin: MeshStandardMaterial; text: Sprite; level: number }> = {}
    for (const { name } of tables) {
      const g = new Group()
      g.userData.id = name
      const seams = new MeshStandardMaterial({ color: '#8b919c', metalness: 0.6, roughness: 0.3, emissive: ACCENT, emissiveIntensity: 0 })
      const skin = metal()
      for (let k = 0; k < 3; k++) {
        const m = new Mesh(drum, skin)
        m.position.y = (k - 1) * 0.25
        const s = new Mesh(seam, seams)
        s.rotation.x = Math.PI / 2
        s.position.y = m.position.y + 0.1
        g.add(m, s)
      }
      const text = word(name, narrow ? 0.52 : 0.36)
      text.position.y = narrow ? -0.78 : -0.72
      g.add(text)
      g.position.set(...spots[name])
      g.userData.home = g.position.y
      root.add(g)
      nodes[name] = { g, seams, skin, text, level: 0 }
    }
    const edges = tables.flatMap((t) => t.links.map((to) => {
      const a = new Vector3(...spots[t.name])
      const b = new Vector3(...spots[to])
      const mid = a.clone().lerp(b, 0.5)
      mid.z -= 0.7
      const curve = new CatmullRomCurve3([a, mid, b])
      const line = new Mesh(new TubeGeometry(curve, 32, 0.022, 8), new MeshStandardMaterial({ color: '#6b7280', emissive: ACCENT, emissiveIntensity: 0, roughness: 0.5 }))
      const packet = glow(0.5)
      root.add(line, packet)
      return { from: t.name, to, curve, line, packet, level: 0 }
    }))
    let active = 'classes'
    let turn = 0
    const grey = new Color('#a8aeb9')
    const white = new Color('#ffffff')
    const orange = new Color(ACCENT)
    const linked = (n: string) => edges.some((e) => (e.from === active && e.to === n) || (e.to === active && e.from === n))
    return {
      targets: Object.values(nodes).map((n) => n.g),
      set(name) { active = name },
      drag(dx) { turn = clamp(turn + dx * 0.006, -1.1, 1.1) },
      fit(aspect) { camera.position.set(0, 1.5, Math.max(9.4, 18.8 / aspect)); camera.lookAt(0, -0.12, 0) },
      update({ dt, time: t, pointer }) {
        const k = follow(dt, still ? 99 : 6)
        turn += (0 - turn) * follow(dt, 0.6)
        root.rotation.y += (pointer.x * 0.16 + turn - root.rotation.y) * k
        root.rotation.x += (pointer.y * 0.07 - root.rotation.x) * k
        Object.entries(nodes).forEach(([name, n], i) => {
          const goal = name === active ? 1 : linked(name) ? 0.4 : 0
          n.level += (goal - n.level) * k
          n.g.position.y = n.g.userData.home + Math.sin(t * 0.9 + i * 1.3) * 0.05
          n.g.scale.setScalar(1 + n.level * 0.14)
          n.seams.emissiveIntensity = n.level * 1.8
          n.skin.emissive.set(ACCENT)
          n.skin.emissiveIntensity = name === active ? n.level * 0.55 : 0
          n.skin.color.set('#3a3f49').lerp(orange, name === active ? n.level * 0.85 : 0)
          n.text.material.color.copy(grey).lerp(white, clamp(n.level * 2.5, 0, 1))
        })
        edges.forEach((e, i) => {
          const on = e.from === active || e.to === active
          e.level += ((on ? 1 : 0) - e.level) * k
          e.line.material.emissiveIntensity = e.level * 1.1
          const p = (t * 0.28 + i * 0.23) % 1
          e.curve.getPoint(p, e.packet.position)
          e.packet.material.opacity = e.level * Math.min(1, p * 6, (1 - p) * 6)
        })
      },
    }
  },

  // Every skill on a globe. Picking one turns it to the front.
  globe(scene, camera, { skills, usable, still }) {
    const R = 2.25
    const ball = new Group()
    scene.add(ball)
    const wire = new LineSegments(new WireframeGeometry(new IcosahedronGeometry(1.75, 2)), new LineBasicMaterial({ color: '#59606d', transparent: true, opacity: 0.38 }))
    const core = glow(4.6)
    core.material.opacity = 0.4
    ball.add(wire)
    scene.add(core)
    const front = new Vector3(0, 0, 1)
    const words = skills.map((name, i) => {
      const y = 1 - ((i + 0.5) / skills.length) * 2
      const r = Math.sqrt(1 - y * y)
      const a = i * Math.PI * (3 - Math.sqrt(5))
      const dir = new Vector3(Math.cos(a) * r, y, Math.sin(a) * r)
      const s = word(name, 0.42)
      s.position.copy(dir).multiplyScalar(R)
      if (usable.includes(name)) s.userData.id = name
      ball.add(s)
      return { name, s, dir, level: 0 }
    })
    const spin = new Quaternion()
    const axis = new Vector3()
    const at = new Vector3()
    const goal = new Quaternion()
    const vel = new Vector2(0.16, 0)
    let active = ''
    let over: string | null = null
    let homing = 0
    const grey = new Color('#8d94a1')
    const white = new Color('#ffffff')
    const orange = new Color(ACCENT)
    return {
      targets: words.filter((w) => w.s.userData.id).map((w) => w.s),
      set(name) {
        active = name
        const w = words.find((x) => x.name === name)
        if (!w) return
        // The shortest turn that brings this word to the front from where the globe is now.
        at.copy(w.dir).applyQuaternion(ball.quaternion)
        goal.setFromUnitVectors(at, front).multiply(ball.quaternion)
        homing = 2.4
        vel.set(0, 0)
        if (still) ball.quaternion.copy(goal)
      },
      hover(id) { over = id },
      drag(dx, dy) { homing = 0; vel.set(dx * 0.35, dy * 0.35) },
      fit(aspect) { camera.position.set(0, 0, aspect < 1 ? 12.4 / aspect : 12.4) },
      update({ dt, pointer }) {
        if (!still) {
          if (homing > 0) { homing -= dt; ball.quaternion.slerp(goal, follow(dt, 4)) } else {
            vel.x += (0.16 - vel.x) * follow(dt, 1.4)
            vel.y += (0 - vel.y) * follow(dt, 1.4)
            axis.set(vel.y, vel.x, 0)
            const speed = axis.length()
            if (speed > 0.0001) ball.quaternion.premultiply(spin.setFromAxisAngle(axis.divideScalar(speed), speed * dt)).normalize()
          }
        }
        scene.rotation.set(pointer.y * 0.08, pointer.x * 0.12, 0)
        words.forEach((w) => {
          const depth = (at.copy(w.dir).applyQuaternion(ball.quaternion).z + 1) / 2
          w.level += ((w.name === active ? 1 : w.name === over ? 0.45 : 0) - w.level) * follow(dt, still ? 99 : 7)
          const size = 0.72 + depth * 0.38 + w.level * 0.35
          w.s.scale.set(w.s.userData.size[0] * size, w.s.userData.size[1] * size, 1)
          w.s.material.opacity = Math.max(w.level * 0.9, 0.12 + depth * depth * 0.88)
          w.s.material.color.copy(w.s.userData.id ? white : grey).lerp(orange, w.level)
        })
      },
    }
  },

  // A year of GitHub activity as a city: one block per day, one row per weekday.
  city(scene, camera, { days, narrow, still }) {
    const lead = new Date(`${days[0].date}T00:00:00Z`).getUTCDay()
    const slots = days.map((d, i) => ({ ...d, i, week: Math.floor((i + lead) / 7), day: (i + lead) % 7 }))
    const weeks = slots[slots.length - 1].week + 1
    const from = narrow ? Math.max(0, weeks - 18) : 0 // phones show the latest months
    const shown = slots.filter((s) => s.week >= from)
    const wide = weeks - from
    const gap = 0.34
    const most = Math.max(4, ...shown.map((s) => s.count))
    const city = new Group()
    scene.add(city)
    const blocks = new InstancedMesh(new BoxGeometry(0.28, 1, 0.28), new MeshStandardMaterial({ roughness: 0.42, metalness: 0.15 }), shown.length)
    blocks.frustumCulled = false
    const tones = ['#2b2f38', '#8a3a22', '#c04a29', '#ee5630', '#ff7a4d'].map((c) => new Color(c))
    const white = new Color('#ffffff')
    shown.forEach((s, k) => blocks.setColorAt(k, tones[s.level] ?? tones[4]))
    city.add(blocks)
    const ground = new Mesh(new RoundedBoxGeometry(wide * gap + 0.4, 0.16, 7 * gap + 0.4, 3, 0.06), metal())
    ground.position.y = -0.08
    city.add(ground)
    const heat = glow(9)
    heat.position.set(0, -0.6, -2.5)
    heat.scale.set(wide * gap * 1.1, 6, 1)
    heat.material.opacity = 0.3
    scene.add(heat)
    const o = new Object3D()
    let rise = still ? 1 : 0
    let hover = -1
    let turn = 0
    return {
      drag(dx) { turn = clamp(turn + dx * 0.004, -0.7, 0.7) },
      probe(ray) {
        blocks.computeBoundingSphere()
        const hit = ray.intersectObject(blocks)[0]
        const next = hit?.instanceId ?? -1
        if (next !== hover) {
          if (hover >= 0) blocks.setColorAt(hover, tones[shown[hover].level] ?? tones[4])
          if (next >= 0) blocks.setColorAt(next, white)
          if (blocks.instanceColor) blocks.instanceColor.needsUpdate = true
          hover = next
        }
        return next >= 0 ? shown[next].i : null
      },
      fit(aspect) {
        const far = Math.max(9, (wide * gap * 1.2 + 1.6) / (2 * Math.tan((14 * Math.PI) / 180) * aspect))
        camera.position.set(0, far * 0.5, far * 0.9)
        camera.lookAt(0, 0.55, 0)
      },
      update({ dt, pointer, progress: p }) {
        rise += (clamp((p - 0.25) / 0.6, 0, 1) - rise) * follow(dt, still ? 99 : 3)
        turn += (0 - turn) * follow(dt, 0.6)
        city.rotation.y += (-0.2 + pointer.x * 0.1 + turn - city.rotation.y) * follow(dt, still ? 99 : 4)
        shown.forEach((s, k) => {
          // The city goes up from left to right.
          const t = clamp(rise * 2 - (s.week - from) / wide, 0, 1)
          const h = 0.07 + (s.count ? 0.25 + Math.sqrt(s.count / most) * 2.1 : 0) * t * t * (3 - 2 * t)
          o.position.set((s.week - from - (wide - 1) / 2) * gap, h / 2, (s.day - 3) * gap)
          o.scale.set(1, h, 1)
          o.updateMatrix()
          blocks.setMatrixAt(k, o.matrix)
        })
        blocks.instanceMatrix.needsUpdate = true
      },
    }
  },

  // Each certificate is a plaque. Pick one to bring it forward, drag or tap it to see its back.
  certificates(scene, camera, { items, still }) {
    const W = 3.4
    const H = 2.15
    const root = new Group()
    scene.add(root)
    const plate = new RoundedBoxGeometry(W, H, 0.14, 5, 0.07)
    const edge = new RoundedBoxGeometry(W + 0.03, H + 0.03, 0.04, 3, 0.018)
    const face = new PlaneGeometry(W - 0.2, H - 0.2)
    const disc = new CylinderGeometry(0.36, 0.36, 0.1, 48)
    const rim = new TorusGeometry(0.36, 0.035, 10, 60)
    const tooth = new RoundedBoxGeometry(0.075, 0.1, 0.09, 2, 0.02)
    const tail = new BoxGeometry(0.17, 0.5, 0.03)
    const cards = items.map((c) => {
      const g = new Group()
      g.userData.id = c.id
      const trim = hot(0.4)
      g.add(new Mesh(plate, metal()), new Mesh(edge, trim))
      for (const back of [false, true]) {
        const map = plaque(c, back)
        const m = new Mesh(face, new MeshStandardMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.4, roughness: 0.5, metalness: 0.1 }))
        m.position.z = back ? -0.073 : 0.073
        if (back) m.rotation.y = Math.PI
        g.add(m)
      }
      // The seal stands off the front.
      const seal = new Group()
      seal.position.set(W / 2 - 0.62, -H / 2 + 0.68, 0.13)
      const pale = new MeshStandardMaterial({ color: '#eef0f4', roughness: 0.35, metalness: 0.15 })
      const body = new Mesh(disc, pale)
      body.rotation.x = Math.PI / 2
      seal.add(body, new Mesh(rim, hot(1)))
      for (let i = 0; i < 24; i++) {
        const m = new Mesh(tooth, pale)
        const a = (i / 24) * Math.PI * 2
        m.position.set(Math.cos(a) * 0.41, Math.sin(a) * 0.41, 0)
        m.rotation.z = a - Math.PI / 2
        seal.add(m)
      }
      for (const side of [-1, 1]) {
        const m = new Mesh(tail, hot(0.5))
        m.position.set(side * 0.15, -0.5, -0.04)
        m.rotation.z = side * 0.22
        seal.add(m)
      }
      const mark = word(c.mark, 0.36)
      const sign = new Mesh(new PlaneGeometry(...(mark.userData.size as [number, number])), new MeshBasicMaterial({ map: mark.material.map, color: '#14161a', transparent: true, toneMapped: false }))
      sign.position.z = 0.056
      seal.add(sign)
      g.add(seal)
      root.add(g)
      return { id: c.id, g, trim, angle: 0, rest: 0, level: 0, held: 0 }
    })
    const shine = glow(7)
    shine.position.set(-0.4, -0.2, -2.6)
    shine.material.opacity = 0.35
    scene.add(shine)
    let active = items[0].id
    let over: string | null = null
    const front = () => cards.find((c) => c.id === active)!
    return {
      targets: cards.map((c) => c.g),
      hover(id) { over = id },
      // Tapping the plaque in front turns it over; the others come forward through `set`.
      tap(id) { if (id === active) { const c = front(); c.rest = Math.round(c.rest / Math.PI + 1) * Math.PI } },
      drag(dx) { const c = front(); c.held = 0.2; c.angle += dx * 0.013; c.rest = Math.round(c.angle / Math.PI) * Math.PI },
      set(id) { active = id; cards.forEach((c) => { if (c.id !== id) c.rest = Math.round(c.rest / (Math.PI * 2)) * Math.PI * 2 }) },
      fit(aspect) { camera.position.set(0, 0.5, Math.max(7.2, 10.4 / aspect)); camera.lookAt(0, 0, 0) },
      update({ dt, time: t, pointer }) {
        const k = follow(dt, still ? 99 : 5)
        const first = cards.findIndex((c) => c.id === active)
        cards.forEach((c, i) => {
          const behind = (i - first + cards.length) % cards.length
          const at = behind === 0 ? 1 : 0
          c.level += (at - c.level) * k
          // It settles on its nearest side once the finger lets go, not during the drag.
          c.held -= dt
          if (c.held <= 0) c.angle += (c.rest - c.angle) * k
          const lift = over === c.id ? 0.12 : 0
          c.g.position.x += ((at ? -0.5 : 0.5 + behind * 0.65) - c.g.position.x) * k
          c.g.position.y += ((at ? -0.12 : 0.2 + behind * 0.42) + lift + Math.sin(t * 0.9 + i * 2) * 0.05 - c.g.position.y) * k
          c.g.position.z += ((at ? 0.9 : -behind * 1.3) - c.g.position.z) * k
          c.g.rotation.set(pointer.y * 0.12, c.angle + pointer.x * 0.22 * c.level - 0.22 - (1 - c.level) * 0.2, 0)
          c.trim.emissiveIntensity = 0.3 + c.level * 0.9 + (over === c.id ? 0.8 : 0)
        })
      },
    }
  },

  // A field of blocks that ripples, and rises under the pointer.
  wave(scene, camera) {
    const cols = 57
    const rows = 12
    const blocks = new InstancedMesh(new BoxGeometry(0.42, 1, 0.42), new MeshStandardMaterial({ color: ACCENT, roughness: 0.55, metalness: 0.1, emissive: ACCENT, emissiveIntensity: 0.42 }), cols * rows)
    blocks.frustumCulled = false
    scene.add(blocks)
    const o = new Object3D()
    const at = new Vector2()
    let reach = 10
    const ripples: { x: number; age: number }[] = []
    return {
      tap(_, x) { ripples.push({ x: x * reach, age: 0 }); if (ripples.length > 4) ripples.shift() },
      fit(aspect) { camera.position.set(0, 3.4, 11); camera.lookAt(0, 0.55, 0); reach = 11.5 * Math.tan((14 * Math.PI) / 180) * aspect },
      update({ dt, time: t, pointer }) {
        at.lerp(pointer, follow(dt, 4))
        const px = at.x * reach
        ripples.forEach((r) => { r.age += dt })
        while (ripples[0]?.age > 3) ripples.shift()
        for (let i = 0; i < cols * rows; i++) {
          const x = ((i % cols) - (cols - 1) / 2) * 0.5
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
          o.scale.set(1, h + 4, 1)
          o.updateMatrix()
          blocks.setMatrixAt(i, o.matrix)
        }
        blocks.instanceMatrix.needsUpdate = true
      },
    }
  },
}
