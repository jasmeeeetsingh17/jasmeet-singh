// The 3D scene in the hero: a web app's three layers, floating apart, with data moving between them.
import {
  ACESFilmicToneMapping, AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry,
  Group, InstancedMesh, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, type MeshStandardMaterial,
  Object3D, PerspectiveCamera, PCFShadowMap, PlaneGeometry, PointLight, Points, PointsMaterial, Raycaster, Scene, Sprite,
  SpriteMaterial, SRGBColorSpace, TextureLoader, TorusGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { disposeAll } from './dispose'
import { ACCENT, castShadows, dark as darkMetal, hot as hotMetal, keyLight, light as lightMetal, metal as slabMetal, studio } from './look'

const W = 5
const D = 3.4

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.25, 'rgba(255,255,255,.45)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  return new CanvasTexture(c)
}

// `labels` are DOM nodes that follow the layers. `select` pulls one layer out, or none with -1.
type StackOptions = { image: string; labels?: (HTMLElement | null)[]; still?: boolean; onPick?: (layer: number) => void }

export function mountStack(canvas: HTMLCanvasElement, { image, labels = [], still = false, onPick }: StackOptions) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 100)
  camera.position.z = 17
  const env = studio(renderer)
  scene.environment = env

  scene.add(keyLight(2.4, 7, canvas.clientWidth < 700 ? 1024 : 2048))

  const root = new Group() // position on screen
  const spin = new Group() // rotation
  root.add(spin)
  scene.add(root)

  const metal = slabMetal()
  const dark = darkMetal()
  const light = lightMetal()
  const hot = hotMetal(1.6)
  const trims = [hotMetal(0.4), hotMetal(0.4), hotMetal(0.4)] // the lit line round each layer

  const layers = [0, 1, 2].map((i) => {
    const g = new Group()
    g.userData.i = i
    g.add(new Mesh(new RoundedBoxGeometry(W, 0.2, D, 5, 0.09), metal))
    g.add(new Mesh(new RoundedBoxGeometry(W + 0.025, 0.035, D + 0.025, 3, 0.015), trims[i]))
    spin.add(g)
    return g
  })
  const [ui, api, db] = layers

  // Interface: a browser window showing a real project.
  const bar = new Mesh(new BoxGeometry(W - 0.2, 0.02, 0.26), dark)
  bar.position.set(0, 0.11, -D / 2 + 0.23)
  ui.add(bar)
  const dotGeo = new CylinderGeometry(0.045, 0.045, 0.02, 20)
  for (let i = 0; i < 3; i++) {
    const m = new Mesh(dotGeo, i ? light : hot)
    m.position.set(-W / 2 + 0.28 + i * 0.16, 0.13, -D / 2 + 0.23)
    ui.add(m)
  }
  const screen = new MeshBasicMaterial({ color: '#0b0c0f', toneMapped: false })
  const page = new Mesh(new PlaneGeometry(W - 0.2, D - 0.5), screen)
  page.rotation.x = -Math.PI / 2
  page.position.set(0, 0.112, 0.14)
  ui.add(page)
  const texture = new TextureLoader().load(image, (t) => {
    // Crop the screenshot to the plane's shape, keeping its top.
    const ratio = (1360 / 850) / ((W - 0.2) / (D - 0.5))
    if (ratio < 1) { t.repeat.set(1, ratio); t.offset.set(0, 1 - ratio) } else { t.repeat.set(1 / ratio, 1); t.offset.set((1 - 1 / ratio) / 2, 0) }
    screen.map = t
    screen.color.set('#ffffff')
    screen.needsUpdate = true
    draw()
  })
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8

  // API: a board of chips, some of them busy.
  const cols = 9
  const rows = 6
  const chips = new InstancedMesh(new RoundedBoxGeometry(0.36, 0.2, 0.32, 2, 0.03), dark, cols * rows)
  const busy: Mesh<RoundedBoxGeometry, MeshStandardMaterial>[] = []
  const o = new Object3D()
  for (let i = 0; i < cols * rows; i++) {
    const x = ((i % cols) - (cols - 1) / 2) * 0.52
    const z = (Math.floor(i / cols) - (rows - 1) / 2) * 0.52
    const h = 0.5 + ((i * 37) % 11) / 8
    const on = (i * 7) % 13 === 0
    o.position.set(x, 0.1 + 0.1 * h, z)
    o.scale.set(on ? 0 : 1, h, on ? 0 : 1)
    o.updateMatrix()
    chips.setMatrixAt(i, o.matrix)
    if (on) {
      const m = new Mesh(new RoundedBoxGeometry(0.36, 0.2, 0.32, 2, 0.03), hot.clone())
      m.position.set(x, 0.1 + 0.1 * h, z)
      m.scale.y = h
      api.add(m)
      busy.push(m)
    }
  }
  api.add(chips)

  // Database: three drums with a lit seam on each disk.
  const disk = new CylinderGeometry(0.62, 0.62, 0.24, 48)
  const seam = new TorusGeometry(0.62, 0.018, 8, 64)
  for (const x of [-1.6, 0, 1.6]) {
    for (let k = 0; k < 3; k++) {
      const m = new Mesh(disk, k % 2 ? dark : light)
      m.position.set(x, 0.24 + k * 0.29, 0)
      const s = new Mesh(seam, hot)
      s.rotation.x = Math.PI / 2
      s.position.set(x, 0.24 + k * 0.29 + 0.145, 0)
      db.add(m, s)
    }
  }

  // Wires and the packets that run along them.
  const posts = [[-2.15, 1.35], [2.15, 1.35], [-2.15, -1.35], [2.15, -1.35]]
  const wireGeo = new BufferGeometry()
  wireGeo.setAttribute('position', new BufferAttribute(new Float32Array(posts.length * 6), 3))
  spin.add(new LineSegments(wireGeo, new LineBasicMaterial({ color: '#6b7280', transparent: true, opacity: 0.7 })))
  const glow = glowTexture()
  const packets = Array.from({ length: 10 }, (_, i) => {
    const s = new Sprite(new SpriteMaterial({ map: glow, color: ACCENT, blending: AdditiveBlending, depthWrite: false, transparent: true }))
    s.scale.setScalar(0.5)
    s.userData = { post: posts[i % posts.length], pace: 0.09 + (i % 3) * 0.03, from: i / 10, up: i % 2 === 0 }
    spin.add(s)
    return s
  })
  const lamp = new PointLight(ACCENT, 26, 9)
  spin.add(lamp)
  castShadows(spin)

  // Light spilling from the busy chips.
  const halos = busy.map((m) => {
    const s = new Sprite(new SpriteMaterial({ map: glow, color: ACCENT, blending: AdditiveBlending, depthWrite: false, transparent: true }))
    s.position.copy(m.position)
    s.position.y += 0.1
    api.add(s)
    return s
  })

  // Dust, for depth.
  const dust = new BufferGeometry()
  const n = 260
  const at = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) at.set([Math.sin(i * 12.9) * 13, Math.cos(i * 78.2) * 8, Math.sin(i * 37.7) * 7 - 3], i * 3)
  dust.setAttribute('position', new BufferAttribute(at, 3))
  const specks = new Points(dust, new PointsMaterial({ color: '#9aa2b1', size: 0.035, transparent: true, opacity: 0.6 }))
  scene.add(specks)

  const pointer = new Vector2()
  const ray = new Raycaster()
  const ease = { x: 0, y: 0, gap: still ? 1.75 : 0.35, lift: [0, 0, 0] }
  let turn = 0
  let speed = 0 // keeps turning a little after you let go
  let active = -1
  const out = [0, 0, 0]
  let drag: { x: number; y: number; turn: number; last: number } | null = null
  let hover = -1
  let scroll = 0
  let time = 0
  let flow = 0 // time as the packets feel it; they rush while a layer is out
  let rush = 1
  let last = 0
  let frame = 0
  let visible = true
  let size = { w: 1, h: 1 }

  function pose(dt: number) {
    const k = still ? 1 : 1 - Math.exp(-dt * 5)
    ease.x += (pointer.x - ease.x) * k
    ease.y += (pointer.y - ease.y) * k
    ease.gap += (1.75 + scroll * 1.5 - ease.gap) * (still ? 1 : 1 - Math.exp(-dt * 2.4))
    if (!drag && !still) {
      turn += speed * dt
      speed *= Math.exp(-dt * 2.5)
      turn += (0 - turn) * (1 - Math.exp(-dt * 0.8))
    }
    rush += ((active >= 0 ? 2.6 : 1) - rush) * k
    flow += dt * rush
    spin.rotation.set(0.5 + ease.y * 0.12 + scroll * 0.25, -0.62 + ease.x * 0.22 + turn + Math.sin(time * 0.25) * 0.08 + scroll * 0.7, 0)
    layers.forEach((g, i) => {
      ease.lift[i] += ((hover === i ? 0.3 : 0) - ease.lift[i]) * k
      out[i] += ((active === i ? 1 : 0) - out[i]) * k
      g.position.y = (1 - i) * ease.gap + ease.lift[i] + out[i] * 0.3 + Math.sin(time * 0.8 + i) * 0.04
      g.position.x = out[i] * 0.15
      g.position.z = out[i] * (canvas.clientWidth < 700 ? 0.5 : 1.1)
      trims[i].emissiveIntensity = 0.35 + ease.lift[i] * 3 + out[i] * 2.2
    })
    const top = ui.position.y
    const bottom = db.position.y
    const p = wireGeo.attributes.position
    posts.forEach(([x, z], i) => { p.setXYZ(i * 2, x, bottom, z); p.setXYZ(i * 2 + 1, x, top, z) })
    p.needsUpdate = true
    packets.forEach((s) => {
      const { post, pace, from, up } = s.userData
      const t = (from + flow * pace) % 1
      s.position.set(post[0], bottom + (top - bottom) * (up ? t : 1 - t), post[1])
      s.material.opacity = Math.min(1, t * 8, (1 - t) * 8)
    })
    busy.forEach((m, i) => {
      const beat = (1 + Math.sin(time * 2.2 + i * 1.7)) / 2
      m.material.emissiveIntensity = 0.3 + beat * 1.5
      halos[i].material.opacity = 0.12 + beat * 0.4
      halos[i].scale.setScalar(0.9 + beat * 0.5)
    })
    lamp.position.set(Math.sin(time * 0.5) * 1.5, (api.position.y + db.position.y) / 2 + 0.3, 1)
    specks.rotation.y = time * 0.012 + ease.x * 0.04
  }

  const corner = new Vector3()
  function place() {
    labels.forEach((el, i) => {
      if (!el) return
      corner.set(-W / 2, 0, D / 2)
      layers[i].localToWorld(corner).project(camera)
      el.style.transform = `translate(${((corner.x + 1) / 2) * size.w}px, ${((1 - corner.y) / 2) * size.h}px) translate(calc(-100% - 14px), -50%)`
    })
  }

  function draw() {
    scene.updateMatrixWorld()
    place()
    renderer.render(scene, camera)
  }

  function loop(now: number) {
    frame = requestAnimationFrame(loop)
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000 || 0.016))
    last = now
    time += dt
    pose(dt)
    draw()
  }

  function run() {
    cancelAnimationFrame(frame)
    if (!still && visible && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(loop) }
  }

  function resize() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    size = { w, h }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 700 ? 1.5 : 2))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    // The visible height at the scene is about 9.1 units; fit the stack to the free space.
    const vw = 9.1 * camera.aspect
    // Beside the name on wide screens and on phones held sideways, above it otherwise.
    if (w >= 1024) { root.position.set(vw * 0.23, 0.15, 0); root.scale.setScalar(Math.min(1.1, vw / 14)) } else if (w > h * 1.3) { root.position.set(vw * 0.25, -0.5, 0); root.scale.setScalar(Math.min(0.85, vw / 17)) } else {
      // The header takes 56px; the name, text, buttons and tab bar about 380px. The stack gets the space between.
      const px = 9.1 / h
      const free = (h - 436) * px
      root.position.set(0, 4.55 - 56 * px - free / 2, 0)
      root.scale.setScalar(Math.min(0.95, vw / 7.4, free / 5.6))
    }
    pose(0.016)
    draw()
  }

  const layerAt = (e: PointerEvent): number => {
    const r = canvas.getBoundingClientRect()
    ray.setFromCamera(new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), camera)
    let g: Object3D | null = ray.intersectObjects(layers, true)[0]?.object ?? null
    while (g && g.userData.i === undefined) g = g.parent
    return g ? g.userData.i : -1
  }
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
    if (drag) {
      turn = Math.max(-3.4, Math.min(3.4, drag.turn + (e.clientX - drag.x) * 0.008))
      speed = Math.max(-5, Math.min(5, (e.clientX - drag.last) * 0.3))
      drag.last = e.clientX
    } else {
      hover = e.pointerType === 'mouse' && e.target === canvas ? layerAt(e) : -1
      canvas.style.cursor = hover >= 0 ? 'pointer' : ''
    }
    if (still) { pose(1); draw() }
  }
  const onDown = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, turn, last: e.clientX }; speed = 0 }
  const onUp = (e: PointerEvent) => {
    // A press that didn't move is a pick. Picking the same layer again, or empty space, puts it back.
    if (drag && e.type === 'pointerup' && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) {
      const i = layerAt(e)
      if (i >= 0 || active >= 0) onPick?.(i === active ? -1 : i)
    }
    drag = null
  }
  const onScroll = () => { scroll = Math.min(1, Math.max(0, window.scrollY / Math.max(1, size.h))) }
  const onLost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(frame) }

  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run() })
  seen.observe(canvas)
  const sized = new ResizeObserver(resize)
  sized.observe(canvas)
  window.addEventListener('pointermove', onMove, { passive: true })
  canvas.addEventListener('pointerdown', onDown)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onUp)
  if (!still) window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('visibilitychange', run)
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', run)
  resize()
  run()

  const select = (layer: number) => { active = layer; if (still) { pose(1); draw() } }
  const destroy = () => {
    cancelAnimationFrame(frame)
    seen.disconnect()
    sized.disconnect()
    window.removeEventListener('pointermove', onMove)
    canvas.removeEventListener('pointerdown', onDown)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('pointercancel', onUp)
    window.removeEventListener('scroll', onScroll)
    document.removeEventListener('visibilitychange', run)
    canvas.removeEventListener('webglcontextlost', onLost)
    canvas.removeEventListener('webglcontextrestored', run)
    disposeAll(scene)
    env.dispose()
    renderer.dispose()
  }
  return { select, destroy }
}
