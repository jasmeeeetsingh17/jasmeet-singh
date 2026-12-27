// CampusFlow: a pop-up book. Each spread stands up one of the app's features.
import {
  CapsuleGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  PlaneGeometry, Shape, SphereGeometry, type BufferGeometry, type Material, type Object3D, type Sprite, type Texture,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Builder } from './scenes'
import { fuse, glow, word } from './sprites'

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const follow = (dt: number, speed: number) => 1 - Math.exp(-dt * speed)
const smooth = (v: number) => v * v * (3 - 2 * v)
// Goes slightly past 1 and settles, like stiff paper springing up.
const spring = (v: number) => 1 + 2.4 * (v - 1) ** 3 + 1.4 * (v - 1) ** 2

const clay = (color: string, roughness = 0.6) => new MeshPhysicalMaterial({ color, roughness, metalness: 0.1, clearcoat: 0.25 })
const block = (w: number, h: number, d: number, r = 0.04) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3))
function add(g: Object3D, geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0) {
  const m = new Mesh(geometry, material)
  m.position.set(x, y, z)
  g.add(m)
  return m
}
function gable(width: number, height: number, depth: number) {
  const s = new Shape()
  s.moveTo(-width / 2, 0)
  s.lineTo(width / 2, 0).lineTo(0, height)
  return new ExtrudeGeometry(s, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2)
}

const W = 2.6 // one page
const D = 3.1
const CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const TURN = 1.7 // seconds to turn a page

type Part = { g: Group; delay: number }
type Spread = { label: Sprite; parts: Part[]; open?: () => void }

export const book: Builder<'book'> = (scene, camera, { still, narrow }) => {
  const paper = clay('#dfe2e8', 0.85)
  const stone = clay('#8b93a3')
  const dark = clay('#2b303b')
  const warm = clay('#ff6a3d')
  const pale = clay('#f1f2f5')
  const ink = clay('#b3b9c5', 0.9)

  const root = new Group()
  root.userData.id = 'book'
  scene.add(root)

  const base = new Group()
  add(base, block(W * 2 + 0.24, 0.1, D + 0.24, 0.05), warm, 0, -0.27, 0)
  for (const side of [-1, 1]) {
    add(base, block(W, 0.2, D, 0.05), paper, (side * W) / 2, -0.11, 0)
    // Lines of writing at the front of each page.
    for (const [i, long] of [1.9, 1.9, 1.2].entries()) add(base, block(long, 0.012, 0.055, 0.005), ink, side * W / 2 - (1.9 - long) / 2, -0.008, 0.88 + i * 0.19)
  }
  fuse(base)
  root.add(base)

  // The page that turns.
  const leaf = new Group()
  add(leaf, block(W, 0.02, D, 0.008), paper, W / 2, 0, 0)
  leaf.position.y = 0.01
  root.add(leaf)

  const spread = (name: string, open?: () => void): Spread => {
    const label = word(name, narrow ? 0.62 : 0.44)
    label.position.set(0, -0.35, D / 2 + (narrow ? 0.75 : 0.6))
    label.material.opacity = 0
    root.add(label)
    return { label, parts: [], open }
  }
  const part = (s: Spread, x: number, z: number, build: (g: Group) => void) => {
    const g = new Group()
    g.position.set(x, 0, z)
    build(g)
    fuse(g)
    root.add(g)
    s.parts.push({ g, delay: s.parts.length })
  }

  // Management: the school.
  const management = spread('Management')
  part(management, 0, -0.35, (g) => {
    add(g, block(0.95, 1.75, 0.8), stone, 0, 0.875, 0)
    add(g, new ConeGeometry(0.82, 0.72, 4).rotateY(Math.PI / 4), warm, 0, 2.1, 0)
    add(g, new CylinderGeometry(0.27, 0.27, 0.06, 32).rotateX(Math.PI / 2), pale, 0, 1.32, 0.41)
    add(g, block(0.04, 0.17, 0.02, 0.005), dark, 0, 1.39, 0.45)
    add(g, block(0.13, 0.04, 0.02, 0.005), dark, 0.05, 1.32, 0.45)
    add(g, block(0.4, 0.62, 0.05), dark, 0, 0.31, 0.4)
  })
  for (const side of [-1, 1]) {
    part(management, side * 1.12, -0.4, (g) => {
      add(g, block(1.35, 0.95, 0.62), stone, 0, 0.475, 0)
      add(g, gable(1.55, 0.42, 0.76), warm, 0, 0.95, 0)
      for (const x of [-0.36, 0, 0.36]) add(g, block(0.2, 0.34, 0.04, 0.02), pale, x, 0.52, 0.31)
    })
  }
  for (const side of [-1, 1]) {
    part(management, side * 2.1, 0.1, (g) => {
      add(g, new CylinderGeometry(0.05, 0.06, 0.3, 12), dark, 0, 0.15, 0)
      add(g, new ConeGeometry(0.28, 0.8, 20), dark, 0, 0.65, 0)
    })
  }

  // Roles: a student, a teacher and an admin.
  const roles = spread('Roles')
  const person = (name: string, x: number, size: number, coat: Material, extra: (g: Group) => void) => part(roles, x, -0.2, (g) => {
    add(g, new CapsuleGeometry(0.3, 0.55 * size, 8, 28), coat, 0, 0.3 + 0.275 * size, 0)
    const head = 0.86 + 0.55 * size
    add(g, new SphereGeometry(0.27, 32, 20), pale, 0, head - 0.02, 0)
    const inner = new Group()
    inner.position.y = head
    extra(inner)
    fuse(inner)
    g.add(inner)
    const text = word(name, narrow ? 0.44 : 0.32)
    text.position.set(0, head + 0.62, 0)
    g.add(text)
  })
  // A teacher with a board behind them.
  person('Teacher', 0, 1.35, stone, (g) => {
    add(g, block(1.5, 1, 0.06), dark, 0, -0.25, -0.42)
    add(g, block(1.6, 0.07, 0.1, 0.02), warm, 0, -0.77, -0.4)
    for (const [y, long] of [[0, 0.24], [-0.18, 0.3]]) add(g, block(long, 0.035, 0.02, 0.005), pale, 0.54, y, -0.38)
  })
  // A student with a graduation cap.
  person('Student', -1.55, 0.7, warm, (g) => {
    add(g, new CylinderGeometry(0.2, 0.22, 0.13, 24), dark, 0, 0.2, 0)
    add(g, block(0.6, 0.04, 0.6, 0.01).rotateY(Math.PI / 4), dark, 0, 0.28, 0)
    add(g, block(0.03, 0.24, 0.03, 0.01), warm, 0.36, 0.17, 0.06)
  })
  // An admin at a desk.
  person('Admin', 1.55, 1, dark, (g) => {
    add(g, block(1, 0.6, 0.34), stone, 0, -1.11, 0.5)
    add(g, block(0.46, 0.3, 0.04, 0.02), warm, 0, -0.66, 0.46)
  })

  // Invite codes: six blocks, with a new code each time the page opens.
  const faces: Mesh<PlaneGeometry, MeshBasicMaterial>[] = []
  const letters = new Map<string, { map: Texture; ratio: number }>()
  const letter = (c: string) => {
    let l = letters.get(c)
    if (!l) {
      const s = word(c, 1)
      l = { map: s.material.map!, ratio: s.scale.x }
      s.material.dispose()
      letters.set(c, l)
    }
    return l
  }
  const codes = spread('Invite codes', () => faces.forEach((f) => {
    const l = letter(CODE[Math.floor(Math.random() * CODE.length)])
    f.material.map = l.map
    f.scale.set(l.ratio * 0.62, 0.62, 1)
  }))
  for (let i = 0; i < 6; i++) {
    part(codes, (i - 2.5) * 0.76, 0.12, (g) => {
      add(g, block(0.66, 0.78, 0.4, 0.08), i % 2 ? dark : warm, 0, 0.39, 0)
      const face = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: letter('A').map, transparent: true, toneMapped: false }))
      face.position.set(0, 0.39, 0.23)
      faces.push(face)
      g.add(face)
    })
  }
  // The classroom door they open.
  part(codes, 0, -0.75, (g) => {
    for (const x of [-0.58, 0.58]) add(g, block(0.16, 1.95, 0.2), stone, x, 0.975, 0)
    add(g, block(1.32, 0.16, 0.2), stone, 0, 2.02, 0)
    const door = new Group()
    door.position.set(-0.5, 0, 0)
    door.rotation.y = -0.6
    add(door, block(0.98, 1.9, 0.07), warm, 0.49, 0.96, 0)
    add(door, new SphereGeometry(0.06, 16, 12), pale, 0.84, 0.95, 0.07)
    g.add(door)
  })

  const halo = glow(9)
  halo.position.set(0, 0.2, -3.2)
  halo.material.opacity = 0.32
  scene.add(halo)

  const spreads = [management, roles, codes]
  let from = -1 // the first spread rises without a page turning
  let to = 0
  let phase = still ? 1 : 0.55
  let begun = !!still
  let rest = 0
  let turn = 0
  const next = () => {
    if (phase < 1 || !begun) return
    from = to
    to = (to + 1) % spreads.length
    phase = still ? 1 : 0
    rest = 0
    spreads[to].open?.()
  }
  const stand = (s: Spread, level: number, rising: boolean) => {
    s.label.material.opacity = clamp(level * 2 - 1, 0, 1)
    s.parts.forEach(({ g, delay }) => {
      const wait = rising ? (delay / s.parts.length) * 0.45 : 0
      const e = clamp((level - wait) / (1 - wait), 0, 1)
      g.visible = e > 0.01
      g.rotation.x = -(Math.PI / 2) * (1 - (rising ? spring(e) : smooth(e)))
      g.scale.z = Math.max(0.03, e)
    })
  }
  return {
    targets: [root],
    tap(id) { if (id) next() },
    drag(dx) { rest = 0; turn = clamp(turn + dx * 0.006, -0.9, 0.9) },
    fit(aspect) {
      const far = Math.max(narrow ? 9.6 : 10.4, (narrow ? 14.4 : 15.6) / aspect)
      camera.position.set(0, far * 0.55, far * 0.84)
      camera.lookAt(0, narrow ? 0.4 : 0.55, 0.15)
    },
    update({ dt, time: t, pointer, progress }) {
      if (progress > 0.5) begun = true
      if (begun && phase < 1) phase = Math.min(1, phase + dt / TURN)
      else if (!still && begun && (rest += dt) > 5.5) next()
      const flip = from < 0 ? 0 : smooth(clamp((phase - 0.22) / 0.45, 0, 1))
      leaf.visible = flip > 0 && flip < 1
      leaf.rotation.z = flip * Math.PI
      spreads.forEach((s, i) => {
        if (i === to) stand(s, clamp((phase - 0.55) / 0.45, 0, 1), true)
        else if (i === from) stand(s, 1 - clamp(phase / 0.3, 0, 1), false)
        else stand(s, 0, false)
      })
      turn += (0 - turn) * follow(dt, 0.8)
      root.rotation.y += (-0.12 + pointer.x * 0.2 + turn - root.rotation.y) * follow(dt, still ? 99 : 5)
      root.position.y = Math.sin(t * 0.9) * 0.03
    },
  }
}
