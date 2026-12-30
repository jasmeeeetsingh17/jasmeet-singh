// The hero's 3D model: my initials, solid, with an orange back. They lean toward the pointer and turn when dragged.
import {
  ACESFilmicToneMapping, type BufferGeometry, DirectionalLight, ExtrudeGeometry, Group, Mesh, MeshPhysicalMaterial,
  PCFShadowMap, PerspectiveCamera, Scene, Shape, Vector2, WebGLRenderer,
} from 'three'
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { disposeAll } from './dispose'
import { ACCENT, castShadows, isLight, keyLight, prepare, studio } from './look'

/* The letters: a line down the middle of each stroke, made thick. */

type Point = [number, number]
const R = 0.6625
const arc = (x: number, y: number, r: number, from: number, to: number): Point[] => {
  const steps = 26
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180
    return [x + Math.cos(a) * r, y + Math.sin(a) * r]
  })
}
const J: Point[] = [[0.62, 1.8], ...arc(-0.23, -0.475, 0.85, 0, -180)]
const S: Point[] = [...arc(0.36, R, R, 14, 90), ...arc(-0.36, R, R, 90, 270), ...arc(0.36, -R, R, 90, -90), ...arc(-0.36, -R, R, -90, -166)]

function stroke(line: Point[], half: number, x: number) {
  const edge = (side: number) => line.map(([px, py], i): Point => {
    const a = line[Math.max(0, i - 1)]
    const b = line[Math.min(line.length - 1, i + 1)]
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    return [x + px - ((b[1] - a[1]) / long) * half * side, py + ((b[0] - a[0]) / long) * half * side]
  })
  return new Shape([...edge(1), ...edge(-1).reverse()].map((p) => new Vector2(...p)))
}

function layer(half: number, depth: number, bevel: number): BufferGeometry {
  const cut = (line: Point[], x: number) => new ExtrudeGeometry(stroke(line, half - bevel, x), {
    depth: depth - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 1,
  })
  const parts = [cut(J, -1.58), cut(S, 1.62)]
  const whole = toCreasedNormals(mergeGeometries(parts)!, 0.5)
  parts.forEach((p) => p.dispose())
  // Smoothing bends the light at the rims of the flat faces, so point those straight out again.
  const { position, normal } = whole.attributes
  for (let i = 0; i < position.count; i += 3) {
    const z = position.getZ(i)
    if (Math.abs(position.getZ(i + 1) - z) > 1e-4 || Math.abs(position.getZ(i + 2) - z) > 1e-4) continue
    for (let k = i; k < i + 3; k++) normal.setXYZ(k, 0, 0, z > depth / 2 - bevel ? 1 : -1)
  }
  return whole.translate(0, 0, -depth / 2 + bevel)
}

const out = (t: number) => 1 - (1 - t) ** 4

// Returns a function that tears it all down.
export function mountLetters(canvas: HTMLCanvasElement, still = false) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== 'production' // checking makes the page wait
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 100)
  camera.position.z = 17
  const env = studio(renderer)
  scene.environment = env
  scene.add(keyLight(2.4, 5, canvas.clientWidth < 700 ? 1024 : 2048))

  const root = new Group() // position on screen
  const spin = new Group() // rotation
  root.add(spin)
  scene.add(root)

  const bright = isLight()
  // White with an orange back in dark mode; orange with a dark back in light mode.
  const front = new MeshPhysicalMaterial({ color: bright ? ACCENT : '#ffffff', emissive: ACCENT, emissiveIntensity: bright ? 0.12 : 0, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.15 })
  const back = new MeshPhysicalMaterial({ color: bright ? '#1b1f27' : ACCENT, emissive: ACCENT, emissiveIntensity: bright ? 0 : 0.5, roughness: 0.4 })
  const face = new Mesh(layer(0.475, 0.62, 0.07), front)
  const plate = new Mesh(layer(0.475, 0.3, 0.07), back)
  plate.position.z = -0.46
  spin.add(face, plate)
  castShadows(spin)
  // A soft light from the front keeps the faces clear.
  const fill = new DirectionalLight('#eef3ff', 1.5)
  fill.position.set(-2, 1, 8)
  scene.add(fill)

  const pointer = new Vector2()
  const ease = { x: 0, y: 0 }
  let turn = 0
  let speed = 0 // keeps turning a little after you let go
  let drag: { x: number; turn: number; last: number } | null = null
  let scroll = 0
  let time = 0
  let last = 0
  let frame = 0
  let visible = true
  let warm = false // the graphics card has the materials ready
  let gone = false
  let view = { w: 1, h: 1 }

  function step(dt: number) {
    const k = still ? 1 : 1 - Math.exp(-dt * 5)
    ease.x += (pointer.x - ease.x) * k
    ease.y += (pointer.y - ease.y) * k
    if (!drag && !still) {
      turn += speed * dt
      speed *= Math.exp(-dt * 2.2)
      turn += (0 - turn) * (1 - Math.exp(-dt * 0.8))
    }
    spin.rotation.set(0.1 + ease.y * 0.16 + scroll * 0.35, -0.45 + ease.x * 0.32 + turn + Math.sin(time * 0.4) * 0.1 + scroll * 0.7, 0)
    // They swing into place once.
    const t = still ? 1 : out(Math.min(1, time / 1.3))
    spin.rotation.y -= (1 - t) * 1.4
    spin.scale.setScalar(0.7 + 0.3 * t)
  }

  function draw() { if (warm) renderer.render(scene, camera) }

  function loop(at: number) {
    frame = requestAnimationFrame(loop)
    const dt = Math.max(0, Math.min(0.05, (at - last) / 1000 || 0.016))
    last = at
    time += dt
    step(dt)
    draw()
  }

  function run() {
    cancelAnimationFrame(frame)
    if (warm && !still && visible && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(loop) }
  }

  function resize() {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    view = { w, h }
    // Very large sharp screens get slightly fewer pixels, to stay smooth.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 700 ? 1.75 : 2, Math.max(1, Math.sqrt(4.5e6 / (w * h)))))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    // The visible height at the scene is about 9.1 units; fit the model to the free space.
    const vw = 9.1 * camera.aspect
    // Beside the name on wide screens and on phones held sideways, above it otherwise.
    if (w >= 1024) { root.position.set(vw * 0.23, 0.1, 0); root.scale.setScalar(Math.min(1.1, vw / 14)) } else if (w > h * 1.3) { root.position.set(vw * 0.25, 0, 0); root.scale.setScalar(Math.min(1.1, vw / 15)) } else {
      // The header takes 56px; the name, text, buttons and tab bar about 320px. The model gets the space between.
      const px = 9.1 / h
      const free = (h - 376) * px
      root.position.set(0, 4.55 - 56 * px - free / 2, 0)
      root.scale.setScalar(Math.min(1.05, vw / 7, free / 4.6))
    }
    step(0)
    draw()
  }

  const over = (e: PointerEvent) => {
    const dx = (pointer.x * camera.aspect * 4.55 - root.position.x) / root.scale.x
    const dy = (-pointer.y * 4.55 - root.position.y) / root.scale.x
    return e.target === canvas && Math.abs(dx) < 3.4 && Math.abs(dy) < 2.3
  }
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
    const on = over(e)
    if (drag) {
      turn = Math.max(-3.4, Math.min(3.4, drag.turn + (e.clientX - drag.x) * 0.008))
      speed = Math.max(-5, Math.min(5, (e.clientX - drag.last) * 0.3))
      drag.last = e.clientX
    } else canvas.style.cursor = on ? 'grab' : ''
    if (still) { step(0); draw() }
  }
  const onDown = (e: PointerEvent) => { drag = { x: e.clientX, turn, last: e.clientX }; speed = 0; onMove(e) }
  const onUp = () => { drag = null }
  const onScroll = () => { scroll = Math.min(1, Math.max(0, window.scrollY / Math.max(1, view.h))) }
  const onLost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(frame) }

  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run() })
  seen.observe(canvas)
  const sized = new ResizeObserver(resize)
  sized.observe(canvas)
  window.addEventListener('pointermove', onMove, { passive: true })
  canvas.addEventListener('pointerdown', onDown)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onUp)
  if (!still) { window.addEventListener('scroll', onScroll, { passive: true }); onScroll() }
  document.addEventListener('visibilitychange', run)
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', run)
  resize()
  prepare(renderer, scene, camera).then(() => {
    if (gone) return
    warm = true
    draw()
    run()
  })

  return () => {
    gone = true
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
}
