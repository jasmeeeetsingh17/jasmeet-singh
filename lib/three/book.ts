// CampusFlow: a pop-up book. Each spread stands up one of the app's real screens.
import {
  CapsuleGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  PlaneGeometry, SphereGeometry, type BufferGeometry, type Material, type Object3D, type Sprite,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { photo } from './projects'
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
const W = 2.6 // one page
const D = 3.1
const [SW, SH] = [4.5, 2.8125] // a standing screen
const SHOT = { w: 1040, h: 650 } // the page size the screens were captured at
const TURN = 1.7 // seconds to turn a page

type Part = { g: Group; delay: number }
type Spread = { label: Sprite; parts: Part[] }

export const book: Builder<'book'> = (scene, camera, { image, still, narrow }, redraw) => {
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
  add(base, block(0.16, 0.02, 0.75, 0.008), warm, 0.5, -0.03, D / 2 + 0.2).rotation.x = 0.5
  fuse(base)
  root.add(base)

  // The page that turns.
  const leaf = new Group()
  add(leaf, block(W, 0.02, D, 0.008), paper, W / 2, 0, 0)
  leaf.position.y = 0.01
  root.add(leaf)

  const spread = (name: string): Spread => {
    const label = word(name, narrow ? 0.62 : 0.44)
    label.position.set(0, -0.35, D / 2 + (narrow ? 0.75 : 0.6))
    label.material.opacity = 0
    root.add(label)
    return { label, parts: [] }
  }
  const part = (s: Spread, x: number, z: number, build: (g: Group) => void) => {
    const g = new Group()
    g.position.set(x, 0, z)
    build(g)
    fuse(g)
    root.add(g)
    s.parts.push({ g, delay: s.parts.length })
  }

  // A real screen from the app. The rectangle, in page pixels, is the part that stands forward from it.
  const screen = (s: Spread, src: string, [x, y, w, h]: number[]) => part(s, 0, -0.75, (g) => {
    const shown = new MeshBasicMaterial({ color: '#c9ccd3', toneMapped: false })
    photo(src, (map) => { shown.map = map; shown.color.set('#f4f4f4'); shown.needsUpdate = true; redraw() })
    add(g, block(SW + 0.16, SH + 0.16, 0.1, 0.05), dark, 0, SH / 2 + 0.08, 0)
    add(g, new PlaneGeometry(SW, SH), shown, 0, SH / 2 + 0.08, 0.055).userData.moves = true
    const k = SW / SHOT.w
    const piece = new PlaneGeometry(w * k, h * k)
    const uv = piece.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (x + uv.getX(i) * w) / SHOT.w, 1 - (y + (1 - uv.getY(i)) * h) / SHOT.h)
    const cx = (x + w / 2) * k - SW / 2
    const cy = SH + 0.08 - (y + h / 2) * k
    add(g, block(w * k + 0.07, h * k + 0.07, 0.05, 0.02), warm, cx, cy, 0.3)
    add(g, piece, shown, cx, cy, 0.33).userData.moves = true
  })

  // Management: the dashboard, with its overview lifted out.
  const management = spread('Management')
  screen(management, image, [280, 172, 736, 292])

  // Roles: the sign-up page, where people choose to be a student or a teacher.
  const roles = spread('Roles')
  screen(roles, '/shots/campusflow-register.webp', [305, 231, 430, 78])
  const person = (x: number, size: number, coat: Material, extra: (g: Group) => void) => part(roles, x, 0.3, (g) => {
    add(g, new CapsuleGeometry(0.22, 0.4 * size, 8, 28), coat, 0, 0.22 + 0.2 * size, 0)
    const head = 0.62 + 0.4 * size
    add(g, new SphereGeometry(0.2, 32, 20), pale, 0, head, 0)
    const hat = new Group()
    hat.position.y = head
    extra(hat)
    fuse(hat)
    g.add(hat)
  })
  // A student with a graduation cap, and a teacher with a book.
  person(-1.75, 0.8, warm, (g) => {
    add(g, new CylinderGeometry(0.15, 0.165, 0.1, 24), dark, 0, 0.16, 0)
    add(g, block(0.46, 0.03, 0.46, 0.01).rotateY(Math.PI / 4), dark, 0, 0.22, 0)
    add(g, block(0.025, 0.18, 0.025, 0.01), warm, 0.27, 0.14, 0.04)
  })
  person(1.75, 1.3, stone, (g) => {
    add(g, block(0.36, 0.26, 0.06, 0.02), warm, 0, -0.42, 0.25)
  })

  // Invite codes: the join page, with the same code in blocks.
  const codes = spread('Invite codes')
  screen(codes, '/shots/campusflow-join.webp', [296, 253, 704, 361])
  ;[...'K7X2MQ'].forEach((c, i) => part(codes, (i - 2.5) * 0.62, 0.42, (g) => {
    add(g, block(0.53, 0.56, 0.34, 0.07), i % 2 ? dark : warm, 0, 0.28, 0)
    const text = word(c, 0.48)
    const face = add(g, new PlaneGeometry(text.scale.x, text.scale.y), new MeshBasicMaterial({ map: text.material.map, transparent: true, toneMapped: false }), 0, 0.28, 0.2)
    face.userData.moves = true
    text.material.dispose()
  }))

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
      const far = Math.max(11, (narrow ? 14.2 : 17.4) / aspect)
      camera.position.set(0, far * 0.46, far * 0.89)
      camera.lookAt(0, narrow ? 0.72 : 0.78, 0.1)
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
