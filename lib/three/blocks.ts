// The hero's 3D model: my initials, built from blocks that part around the pointer.
import {
  ACESFilmicToneMapping, BufferAttribute, BufferGeometry, Color, Group, InstancedBufferAttribute, InstancedMesh, MeshPhysicalMaterial,
  PCFShadowMap, PerspectiveCamera, Plane, PointLight, Points, PointsMaterial, Quaternion, Raycaster, Scene, Vector2, Vector3,
  Matrix4, WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { disposeAll } from './dispose'
import { ACCENT, keyLight, studio } from './look'
import { CELL, initials } from './shapes'

const FLIGHT = 1.15 // seconds a block takes to reach its place
const REACH = 0.95 // how near the pointer has to be to push a block

// A steady "random" number from 0 to 1.
const chance = (i: number, k: number) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s) }
const smooth = (t: number) => t * t * (3 - 2 * t)

// Returns a function that tears it all down.
export function mountBlocks(canvas: HTMLCanvasElement, still = false) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== 'production' // checking makes the page wait
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.1
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new Scene()
  const camera = new PerspectiveCamera(30, 1, 0.1, 100)
  camera.position.z = 17
  const env = studio(renderer)
  scene.environment = env
  scene.add(keyLight(2.6, 5, canvas.clientWidth < 700 ? 1024 : 2048))

  const root = new Group() // position on screen
  const spin = new Group() // rotation
  root.add(spin)
  scene.add(root)
  const lamp = new PointLight(ACCENT, 22, 9)
  lamp.position.set(-1.5, -1, -2.2)
  spin.add(lamp)

  const blocks = initials()
  const count = blocks.length

  /* The blocks: one mesh drawn `count` times. `glow` says how much light each gives off. */
  const material = new MeshPhysicalMaterial({ metalness: 0.3, roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25 })
  material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float glow;\nvarying float vGlow;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;')
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vGlow;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vGlow;')
  }
  const size = CELL * 0.93
  const box = new RoundedBoxGeometry(size, size, size, 1, size * 0.14)
  const glow = new InstancedBufferAttribute(new Float32Array(count), 1)
  box.setAttribute('glow', glow)
  const swarm = new InstancedMesh(box, material, count)
  swarm.setColorAt(0, new Color())
  swarm.castShadow = swarm.receiveShadow = true
  swarm.frustumCulled = false
  spin.add(swarm)
  const matrix = swarm.instanceMatrix.array as Float32Array
  const tint = swarm.instanceColor!.array as Float32Array

  /* Where every block starts, belongs and has been pushed to. Three numbers each, unless noted. */
  const from = new Float32Array(count * 3)
  const to = new Float32Array(count * 3)
  const push = new Float32Array(count * 3)
  const speedOf = new Float32Array(count * 3)
  const wild = new Float32Array(count * 3) // the way it strays in flight
  const wait = new Float32Array(count) // when it takes off
  const loose = new Float32Array(count) // how far the pointer has pushed it
  const kick = Float32Array.from({ length: count }, (_, i) => (chance(i, 14) - 0.2) * 1.6)
  const tone = new Color()
  const axis = blocks.map((b, i) => {
    const a = new Vector3(chance(i, 1) - 0.5, chance(i, 2) - 0.5, chance(i, 3) - 0.5).normalize()
    const far = 2.5 + chance(i, 5) * 3
    const stray = 0.5 + chance(i, 6) * 1.3
    from.set([a.x * far, a.y * far, a.z * far], i * 3)
    to.set([b.x, b.y, b.z], i * 3)
    wild.set([a.x * stray, a.y * stray, a.z * stray], i * 3)
    // They form as a sweep from left to right.
    wait[i] = (b.x + 3) * 0.09 + chance(i, 7) * 0.25
    tone.set(b.color).toArray(tint, i * 3)
    return a
  })
  let time = 0

  // Dust, for depth.
  const dust = new BufferGeometry()
  const specks = 260
  const at = new Float32Array(specks * 3)
  for (let i = 0; i < specks; i++) at.set([Math.sin(i * 12.9) * 13, Math.cos(i * 78.2) * 8, Math.sin(i * 37.7) * 7 - 3], i * 3)
  dust.setAttribute('position', new BufferAttribute(at, 3))
  const cloud = new Points(dust, new PointsMaterial({ color: '#9aa2b1', size: 0.035, transparent: true, opacity: 0.6 }))
  scene.add(cloud)

  const pointer = new Vector2()
  const ray = new Raycaster()
  const wall = new Plane()
  const touch = new Vector3() // the pointer, in the model's own space
  let near = false // the pointer is over the canvas
  const ease = { x: 0, y: 0 }
  let turn = 0
  let speed = 0 // keeps turning a little after you let go
  let drag: { x: number; turn: number; last: number } | null = null
  let scroll = 0
  let last = 0
  let frame = 0
  let frames = 0
  let visible = true
  let warm = false // the graphics card has the materials ready
  let gone = false
  let view = { w: 1, h: 1 }

  // Where the pointer meets the model, on a sheet through its middle that faces the viewer.
  function reach() {
    ray.setFromCamera(new Vector2(pointer.x, -pointer.y), camera)
    wall.setFromNormalAndCoplanarPoint(new Vector3(0, 0, 1), root.position)
    if (!ray.ray.intersectPlane(wall, touch)) return false
    spin.worldToLocal(touch)
    return Math.abs(touch.x) < 3.1 && Math.abs(touch.y) < 2.3
  }

  const quat = new Quaternion()
  const place = new Vector3()
  const scaled = new Vector3()
  const whole = new Matrix4()

  function step(dt: number) {
    const k = still ? 1 : 1 - Math.exp(-dt * 5)
    ease.x += (pointer.x - ease.x) * k
    ease.y += (pointer.y - ease.y) * k
    if (!drag && !still) {
      turn += speed * dt
      speed *= Math.exp(-dt * 2.5)
      turn += (0 - turn) * (1 - Math.exp(-dt * 0.8))
    }
    spin.rotation.set(0.12 + ease.y * 0.14 + scroll * 0.3, -0.42 + ease.x * 0.26 + turn + Math.sin(time * 0.4) * 0.1 + scroll * 0.8, 0)
    spin.updateWorldMatrix(true, false)
    const poke = near && !still && !drag && reach()

    const sweep = ((time * 1.7) % 11) - 4.5 // a band of light that crosses the shape
    const pull = Math.exp(-dt * 7)
    for (let i = 0; i < count; i++) {
      const a = i * 3
      const t = still ? 1 : Math.min(1, Math.max(0, (time - wait[i]) / FLIGHT))
      const e = smooth(t)
      const stray = (t < 1 ? Math.sin(Math.PI * e) : 0) + scroll * 2.6
      let x = from[a] + (to[a] - from[a]) * e + wild[a] * stray
      let y = from[a + 1] + (to[a + 1] - from[a + 1]) * e + wild[a + 1] * stray
      let z = from[a + 2] + (to[a + 2] - from[a + 2]) * e + wild[a + 2] * stray

      // The pointer parts the blocks, and they spring back.
      if (poke) {
        const dx = x - touch.x
        const dy = y - touch.y
        const d = Math.hypot(dx, dy)
        if (d < REACH) {
          const force = (1 - d / REACH) * 26 * dt
          speedOf[a] += (dx / (d + 0.05)) * force
          speedOf[a + 1] += (dy / (d + 0.05)) * force
          speedOf[a + 2] += kick[i] * force
          loose[i] = 1
        }
      }
      if (loose[i]) {
        let off = 0
        let moving = 0
        for (let n = a; n < a + 3; n++) {
          speedOf[n] = (speedOf[n] - push[n] * 60 * dt) * pull
          push[n] += speedOf[n] * dt
          off += Math.abs(push[n])
          moving += Math.abs(speedOf[n])
        }
        if (off + moving < 0.002) { push.fill(0, a, a + 3); speedOf.fill(0, a, a + 3); off = 0 }
        loose[i] = off
        x += push[a]
        y += push[a + 1]
        z += push[a + 2]
      }
      z += still ? 0 : Math.sin(x * 1.3 - time * 1.5) * 0.045

      const scale = 0.6 + 0.4 * e
      const d = x + y * 0.5 - sweep
      glow.array[i] = blocks[i].glow * e + (still || d > 0.6 || d < -0.6 ? 0 : Math.exp(-d * d * 14) * 0.45) + Math.min(0.8, loose[i])
      const spun = stray * 2.4 + loose[i] * 2
      if (spun > 0.001) {
        quat.setFromAxisAngle(axis[i], spun)
        whole.compose(place.set(x, y, z), quat, scaled.setScalar(scale)).toArray(matrix, i * 16)
      } else {
        const m = i * 16
        matrix[m + 1] = matrix[m + 2] = matrix[m + 4] = matrix[m + 6] = matrix[m + 8] = matrix[m + 9] = 0
        matrix[m] = matrix[m + 5] = matrix[m + 10] = scale
        matrix[m + 12] = x
        matrix[m + 13] = y
        matrix[m + 14] = z
        matrix[m + 15] = 1
      }
    }
    swarm.instanceMatrix.needsUpdate = true
    glow.needsUpdate = true
    cloud.rotation.y = time * 0.012 + ease.x * 0.04
  }

  function draw() {
    if (!warm) return
    // Shadows are redrawn every other frame, which nobody can see.
    renderer.shadowMap.needsUpdate = still || (frames++ & 1) === 0
    renderer.render(scene, camera)
  }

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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 700 ? 1.5 : 2, Math.max(1, Math.sqrt(4.5e6 / (w * h)))))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    // The visible height at the scene is about 9.1 units; fit the model to the free space.
    const vw = 9.1 * camera.aspect
    // Beside the name on wide screens and on phones held sideways, above it otherwise.
    if (w >= 1024) { root.position.set(vw * 0.232, 0.1, 0); root.scale.setScalar(Math.min(1.1, vw / 14)) } else if (w > h * 1.3) { root.position.set(vw * 0.25, 0, 0); root.scale.setScalar(Math.min(1.1, vw / 15)) } else {
      // The header takes 56px; the name, text, buttons and tab bar about 320px. The model gets the space between.
      const px = 9.1 / h
      const free = (h - 376) * px
      root.position.set(0, 4.55 - 56 * px - free / 2, 0)
      root.scale.setScalar(Math.min(1.05, vw / 6.6, free / 4.4))
    }
    step(0)
    draw()
  }

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1)
    near = e.target === canvas
    if (drag) {
      turn = Math.max(-3.4, Math.min(3.4, drag.turn + (e.clientX - drag.x) * 0.008))
      speed = Math.max(-5, Math.min(5, (e.clientX - drag.last) * 0.3))
      drag.last = e.clientX
    } else canvas.style.cursor = near && reach() ? 'grab' : ''
    if (still) { step(0); draw() }
  }
  const onDown = (e: PointerEvent) => { drag = { x: e.clientX, turn, last: e.clientX }; speed = 0; onMove(e) }
  const onUp = (e: PointerEvent) => {
    drag = null
    if (e.pointerType !== 'mouse') near = false
  }
  const onLeave = () => { near = false }
  const onScroll = () => { scroll = Math.min(1, Math.max(0, window.scrollY / Math.max(1, view.h))) }
  const onLost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(frame) }

  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run() })
  seen.observe(canvas)
  const sized = new ResizeObserver(resize)
  sized.observe(canvas)
  window.addEventListener('pointermove', onMove, { passive: true })
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointerleave', onLeave)
  window.addEventListener('pointerup', onUp)
  window.addEventListener('pointercancel', onUp)
  if (!still) window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('visibilitychange', run)
  canvas.addEventListener('webglcontextlost', onLost)
  canvas.addEventListener('webglcontextrestored', run)
  resize()
  // Prepared in the background, because doing it during the first frame would freeze the page.
  renderer.compileAsync(scene, camera).catch(() => {}).then(() => {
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
    canvas.removeEventListener('pointerleave', onLeave)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('pointercancel', onUp)
    window.removeEventListener('scroll', onScroll)
    document.removeEventListener('visibilitychange', run)
    canvas.removeEventListener('webglcontextlost', onLost)
    canvas.removeEventListener('webglcontextrestored', run)
    swarm.dispose()
    disposeAll(scene)
    env.dispose()
    renderer.dispose()
  }
}
