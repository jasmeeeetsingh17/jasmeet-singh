// The three layers of the hero model. Each builder fills a slab and returns a function that animates it.
import {
  AdditiveBlending, BoxGeometry, CanvasTexture, Color, CylinderGeometry, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry,
  type Material, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, ShadowMaterial, Shape,
  ShapeGeometry, Sprite, SpriteMaterial, SRGBColorSpace, type Texture, TorusGeometry, Vector2,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ACCENT, dark, hot, light } from './look'

export const W = 5
export const D = 3.4
const TOP = 0.1 // the slab's upper face

// `out` is how far the layer is pulled out, 0 to 1.
export type Animate = (time: number, out: number, ease: number) => void
type Point = [number, number]
const ON = new Color(ACCENT)
const OFF = new Color('#33201c')

// Fuses a group's still parts into one mesh per material, so the graphics card has far less to do.
// Parts that move or are instanced are left alone; `moves` marks a moving mesh.
export function fuse(g: Group) {
  const sets = new Map<Material, Mesh[]>()
  g.children.forEach((c) => {
    if (!(c instanceof Mesh) || c instanceof InstancedMesh || c.userData.moves) return
    sets.set(c.material, [...(sets.get(c.material) ?? []), c])
  })
  sets.forEach((parts, material) => {
    if (parts.length < 2) return
    const old = new Set(parts.map((m) => m.geometry))
    const pieces = parts.map((m) => {
      m.updateMatrix()
      const piece = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
      for (const k of Object.keys(piece.attributes)) if (!['position', 'normal', 'uv'].includes(k)) piece.deleteAttribute(k)
      return piece.applyMatrix4(m.matrix)
    })
    const whole = mergeGeometries(pieces)
    if (!whole) return
    pieces.forEach((p) => p.dispose())
    old.forEach((p) => p.dispose())
    g.remove(...parts)
    g.add(new Mesh(whole, material))
  })
}

function rounded(w: number, h: number, r: number) {
  const s = new Shape()
  s.moveTo(-w / 2 + r, -h / 2)
  s.lineTo(w / 2 - r, -h / 2).quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
  s.lineTo(w / 2, h / 2 - r).quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
  s.lineTo(-w / 2 + r, h / 2).quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r)
  s.lineTo(-w / 2, -h / 2 + r).quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
  return s
}

/* Interface: a browser window whose search bar and trip cards float above the page. */

const PAGE = { w: W - 0.2, d: D - 0.5, z: 0.14 }
// Where things are in the 1360 x 850 screenshot, in pixels: left, top, right, bottom. The page shows its top 822.
const SHOT = { w: 1360, h: 822 }
const TILES = [
  [344, 264, 1016, 320, 27], [72, 571, 355, 814, 18], [383, 571, 666, 814, 18], [694, 571, 977, 814, 18], [1005, 571, 1288, 814, 18],
]

export function buildInterface(g: Group, screen: MeshBasicMaterial): Animate {
  const metal = dark()
  const lamp = hot(1.6)
  const silver = light()
  const bar = new Mesh(new BoxGeometry(W - 0.2, 0.03, 0.26), metal)
  bar.position.set(0, TOP + 0.01, -D / 2 + 0.23)
  g.add(bar)
  const dot = new CylinderGeometry(0.045, 0.045, 0.03, 24)
  for (let i = 0; i < 3; i++) {
    const m = new Mesh(dot, i ? silver : lamp)
    m.position.set(-W / 2 + 0.28 + i * 0.16, TOP + 0.035, -D / 2 + 0.23)
    g.add(m)
  }
  const address = new Mesh(new RoundedBoxGeometry(2.2, 0.025, 0.14, 3, 0.012), new MeshStandardMaterial({ color: '#171a21', roughness: 0.8, envMapIntensity: 0.4 }))
  address.position.set(0, TOP + 0.03, -D / 2 + 0.23)
  g.add(address)

  const page = new Mesh(new PlaneGeometry(PAGE.w, PAGE.d), screen)
  page.rotation.x = -Math.PI / 2
  page.position.set(0, TOP + 0.012, PAGE.z)
  g.add(page)
  // The page is lit like a screen, so the tiles' shadows need a surface of their own.
  const shade = new Mesh(new PlaneGeometry(PAGE.w, PAGE.d), new ShadowMaterial({ opacity: 0.6 }))
  shade.rotation.x = -Math.PI / 2
  shade.position.set(0, TOP + 0.016, PAGE.z)
  shade.userData.catches = true
  g.add(shade)

  const side = new MeshPhysicalMaterial({ color: '#39415a', metalness: 0.3, roughness: 0.35, clearcoat: 1 })
  const tiles = TILES.map(([x0, y0, x1, y1, r], i) => {
    const px = PAGE.w / SHOT.w
    const pz = PAGE.d / SHOT.h
    const w = (x1 - x0) * px
    const d = (y1 - y0) * pz
    const cx = ((x0 + x1) / 2 / SHOT.w - 0.5) * PAGE.w
    const cz = ((y0 + y1) / 2 / SHOT.h - 0.5) * PAGE.d
    const shape = rounded(w, d, r * px)
    const face = new ShapeGeometry(shape, 8)
    const at = face.attributes.position
    const uv = face.attributes.uv
    for (let n = 0; n < at.count; n++) uv.setXY(n, (at.getX(n) + cx) / PAGE.w + 0.5, (at.getY(n) - cz) / PAGE.d + 0.5)
    // Cover the flat copy left on the page.
    const slot = new Mesh(face, new MeshBasicMaterial({ color: i ? '#080a13' : '#131a2f', toneMapped: false }))
    slot.rotation.x = -Math.PI / 2
    slot.position.set(cx, TOP + 0.014, PAGE.z + cz)
    slot.scale.setScalar(1.015)
    g.add(slot)
    const tile = new Group()
    const front = new Mesh(face, screen)
    front.position.z = 0.0405
    tile.add(new Mesh(new ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false, curveSegments: 8 }), side), front)
    tile.rotation.x = -Math.PI / 2
    tile.position.set(cx, TOP, PAGE.z + cz)
    g.add(tile)
    return { tile, level: 0 }
  })

  // The cursor that visits them.
  const arrow = new Shape()
  const tip: Point[] = [[0, 0], [0, -0.42], [0.1, -0.33], [0.17, -0.49], [0.24, -0.46], [0.17, -0.3], [0.3, -0.29]]
  tip.forEach(([x, y], i) => (i ? arrow.lineTo(x, y) : arrow.moveTo(x, y)))
  const cursor = new Mesh(new ExtrudeGeometry(arrow, { depth: 0.045, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), new MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.4 }))
  // It stands up and faces the viewer, or it would be too foreshortened to read.
  cursor.rotation.set(-0.35, 0.62, 0, 'YXZ')
  cursor.scale.setScalar(0.95)
  const stops = tiles.map(({ tile }) => new Vector2(tile.position.x + 0.15, tile.position.z + 0.1))
  cursor.userData.moves = true
  cursor.position.set(stops[2].x, 0.6, stops[2].y)
  g.add(cursor)
  const order = [2, 3, 4, 0, 1]

  return (time, out, ease) => {
    const step = time / 2.4
    const now = order[Math.floor(step) % order.length]
    const press = Math.max(0, 1 - Math.abs((step % 1) - 0.55) * 9)
    const follow = Math.min(1, ease * 0.8)
    cursor.position.x += (stops[now].x - cursor.position.x) * follow
    cursor.position.z += (stops[now].y - cursor.position.z) * follow
    cursor.position.y = tiles[now].tile.position.y + 0.52 - press * 0.12 + out * 0.08
    tiles.forEach((t, i) => {
      t.level += ((i === now ? 1 : 0) - t.level) * ease
      t.tile.position.y = TOP + 0.07 + t.level * 0.13 + out * (0.2 + 0.06 * Math.sin(time * 1.6 + i)) - (i === now ? press * 0.05 : 0)
    })
  }
}

/* API: a circuit board. Signals leave the processor along its tracks. */

const CPU = { z: 0.1, half: 0.7 }
const CHIPS: Point[] = [[-1.62, -0.95], [-1.62, 0.1], [-1.62, 1.1], [-0.45, -1.25], [0.5, -1.25], [-0.45, 1.35], [0.5, 1.35]]

// A track that leaves straight, slants at 45 degrees and arrives straight.
function track(a: Point, b: Point, sideways: boolean): Point[] {
  const [p, q] = sideways ? [a, b] : [[a[1], a[0]], [b[1], b[0]]]
  const along = q[0] - p[0]
  const across = Math.min(Math.abs(q[1] - p[1]), Math.abs(along))
  const straight = ((Math.abs(along) - across) / 2) * Math.sign(along)
  const points: Point[] = [[p[0], p[1]], [p[0] + straight, p[1]], [q[0] - straight, q[1]], [q[0], q[1]]]
  return sideways ? points : points.map(([x, z]) => [z, x])
}

function tracks(): Point[][] {
  const all: Point[][] = []
  for (const k of [-1, 0, 1]) {
    CHIPS.slice(0, 3).forEach(([x, z], i) => all.push(track([-CPU.half, CPU.z + (i - 1) * 0.42 + k * 0.09], [x + 0.3, z + k * 0.09], true)))
    CHIPS.slice(3).forEach(([x, z], i) => {
      const up = i < 2 ? -1 : 1
      all.push(track([(i % 2 ? 1 : -1) * 0.34 + k * 0.1, CPU.z + up * CPU.half], [x + k * 0.1, z - up * 0.15], false))
    })
  }
  for (let i = 0; i < 9; i++) all.push([[CPU.half, CPU.z + (i - 4) * 0.14], [1.95, CPU.z + (i - 4) * 0.14]])
  return all
}

function drawing(w: number, d: number, paint: (c: CanvasRenderingContext2D) => void, unit = 230) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * unit)
  canvas.height = Math.round(d * unit)
  const c = canvas.getContext('2d')!
  c.scale(unit, unit)
  c.translate(w / 2, d / 2)
  paint(c)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 8
  return map
}

export function buildApi(g: Group, glow: Texture): Animate {
  const black = dark()
  const silver = light()
  const paths = tracks()
  const w = W - 0.24
  const d = D - 0.24
  const paint = (base: string | null, line: string, hole: string) => (c: CanvasRenderingContext2D) => {
    c.fillStyle = base ?? '#000000'
    c.fillRect(-w / 2, -d / 2, w, d)
    c.lineWidth = 0.022
    c.lineJoin = 'round'
    c.strokeStyle = line
    c.fillStyle = hole
    paths.forEach((p) => {
      c.beginPath()
      p.forEach(([x, z], i) => (i ? c.lineTo(x, z) : c.moveTo(x, z)))
      c.stroke()
      for (const [x, z] of [p[0], p[p.length - 1]]) { c.beginPath(); c.arc(x, z, 0.03, 0, 7); c.fill() }
    })
    if (!base) return
    c.strokeStyle = '#343a46'
    c.lineWidth = 0.012
    c.strokeRect(-w / 2 + 0.08, -d / 2 + 0.08, w - 0.16, d - 0.16)
    CHIPS.forEach(([x, z]) => c.strokeRect(x - 0.36, z - 0.2, 0.72, 0.4))
  }
  const boardLook = new MeshStandardMaterial({
    map: drawing(w, d, paint('#0b0d12', '#5a3a30', '#c9a08f')),
    emissive: '#ffffff', emissiveMap: drawing(w, d, paint(null, ACCENT, ACCENT)), emissiveIntensity: 0.5, roughness: 0.6, metalness: 0.2, envMapIntensity: 0.5,
  })
  const board = new Mesh(new PlaneGeometry(w, d), boardLook)
  board.rotation.x = -Math.PI / 2
  board.position.y = TOP + 0.004
  g.add(board)

  // The processor: a carrier, a lit gap and a metal lid with its name on it.
  const cpu = new Group()
  cpu.position.set(0, TOP, CPU.z)
  const carrier = new Mesh(new RoundedBoxGeometry(1.4, 0.1, 1.4, 3, 0.03), black)
  carrier.position.y = 0.05
  const ringLook = hot(1.4)
  const gap = new Mesh(new RoundedBoxGeometry(1.2, 0.05, 1.2, 3, 0.02), ringLook)
  gap.position.y = 0.12
  const lid = new Mesh(new RoundedBoxGeometry(1.14, 0.16, 1.14, 4, 0.05), new MeshPhysicalMaterial({ color: '#8b929f', metalness: 0.9, roughness: 0.32, clearcoat: 0.5 }))
  lid.position.y = 0.21
  const sign = drawing(1, 1, () => {}, 320)
  const write = () => {
    const c = (sign.image as HTMLCanvasElement).getContext('2d')!
    c.clearRect(-0.5, -0.5, 1, 1)
    c.fillStyle = '#ffffff'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '800 0.4px "Archivo Variable", system-ui, sans-serif'
    c.fillText('API', 0, 0.02)
    sign.needsUpdate = true
  }
  write()
  document.fonts?.load('800 40px "Archivo Variable"').then(write, () => {})
  const name = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: sign, color: '#14161b', transparent: true, toneMapped: false }))
  name.rotation.x = -Math.PI / 2
  name.position.y = 0.292
  cpu.add(carrier, gap, lid, name)
  g.add(cpu)

  // Chips with legs, each with a light that shows it working.
  const body = new RoundedBoxGeometry(0.58, 0.13, 0.3, 3, 0.025)
  const led = new BoxGeometry(0.09, 0.012, 0.035)
  const lights = new InstancedMesh(led, new MeshBasicMaterial({ toneMapped: false }), CHIPS.length)
  const legs = new InstancedMesh(new BoxGeometry(0.03, 0.05, 0.07), silver, CHIPS.length * 12)
  const o = new Object3D()
  CHIPS.forEach(([x, z], i) => {
    const m = new Mesh(body, black)
    m.position.set(x, TOP + 0.09, z)
    g.add(m)
    o.position.set(x + 0.18, TOP + 0.158, z + 0.07)
    o.updateMatrix()
    lights.setMatrixAt(i, o.matrix)
    lights.setColorAt(i, ON)
    for (let k = 0; k < 12; k++) {
      o.position.set(x + ((k % 6) - 2.5) * 0.09, TOP + 0.03, z + (k < 6 ? -0.17 : 0.17))
      o.updateMatrix()
      legs.setMatrixAt(i * 12 + k, o.matrix)
    }
  })
  g.add(legs, lights)

  // Memory sticks with a light bar along the top.
  const stick = new RoundedBoxGeometry(0.09, 0.4, 1.7, 3, 0.02)
  const strip = new BoxGeometry(0.05, 0.04, 1.6)
  const bars = [0, 1, 2, 3].map((k) => {
    const x = 1.2 + k * 0.22
    const m = new Mesh(stick, black)
    m.position.set(x, TOP + 0.2, CPU.z)
    const look = hot(1)
    const s = new Mesh(strip, look)
    s.position.set(x, TOP + 0.41, CPU.z)
    g.add(m, s)
    return look
  })

  // Capacitors.
  const cans = new InstancedMesh(new CylinderGeometry(0.065, 0.065, 0.2, 20), silver, 8)
  for (let k = 0; k < 8; k++) {
    o.position.set(1.2 + (k % 4) * 0.2, TOP + 0.1, k < 4 ? -1.2 : 1.35)
    o.updateMatrix()
    cans.setMatrixAt(k, o.matrix)
  }
  g.add(cans)

  // Signals.
  const signals = Array.from({ length: 8 }, (_, i) => {
    const s = new Sprite(new SpriteMaterial({ map: glow, color: '#ffb08f', blending: AdditiveBlending, depthWrite: false, transparent: true }))
    s.scale.setScalar(0.2)
    g.add(s)
    return { s, path: paths[(i * 7) % paths.length], from: i / 8, back: i % 3 === 0 }
  })
  const walk = (path: Point[], t: number, s: Sprite) => {
    const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]))
    let left = t * lengths.reduce((a, b) => a + b, 0)
    for (let i = 0; i < lengths.length; i++) {
      if (left > lengths[i] && i < lengths.length - 1) { left -= lengths[i]; continue }
      const f = lengths[i] ? Math.min(1, left / lengths[i]) : 0
      s.position.set(path[i][0] + (path[i + 1][0] - path[i][0]) * f, TOP + 0.03, path[i][1] + (path[i + 1][1] - path[i][1]) * f)
      return
    }
  }

  return (time, out) => {
    const beat = (1 + Math.sin(time * 1.8)) / 2
    ringLook.emissiveIntensity = 1 + beat * 0.8 + out
    boardLook.emissiveIntensity = 0.45 + out * 0.8
    CHIPS.forEach((_, i) => lights.setColorAt(i, Math.sin(time * 3 + i * 2.1) > 0 ? ON : OFF))
    lights.instanceColor!.needsUpdate = true
    bars.forEach((m, i) => { m.emissiveIntensity = 0.35 + ((1 + Math.sin(time * 2.6 - i * 0.9)) / 2) * 1.5 })
    signals.forEach(({ s, path, from, back }) => {
      const t = (from + time * (0.35 + out * 0.3)) % 1
      walk(path, back ? 1 - t : t, s)
      s.material.opacity = Math.min(1, t * 6, (1 - t) * 6)
    })
  }
}

/* Database: three drums of stacked disks, with light in the gaps between them. */

export function buildDatabase(g: Group): Animate {
  const xs = [-1.6, 0, 1.6]
  const w = W - 0.24
  const d = D - 0.24
  const paint = (base: string, line: string) => (c: CanvasRenderingContext2D) => {
    c.fillStyle = base
    c.fillRect(-w / 2, -d / 2, w, d)
    c.strokeStyle = line
    c.lineWidth = 0.022
    for (const x of xs) {
      c.beginPath(); c.arc(x, 0, 0.74, 0, 7); c.stroke()
      for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(x + k * 0.1, 0.74); c.lineTo(x + k * 0.1, 1.28 + k * 0.07); c.stroke() }
    }
    for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(xs[0] + k * 0.1, 1.28 + k * 0.07); c.lineTo(xs[2] + k * 0.1, 1.28 + k * 0.07); c.stroke() }
  }
  const floorLook = new MeshStandardMaterial({
    map: drawing(w, d, paint('#0d0f14', '#5a3a30')), emissive: '#ffffff', emissiveMap: drawing(w, d, paint('#000000', ACCENT)),
    emissiveIntensity: 0.5, roughness: 0.5, metalness: 0.3, envMapIntensity: 0.5,
  })
  const floor = new Mesh(new PlaneGeometry(w, d), floorLook)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = TOP + 0.004
  g.add(floor)

  // Outline of one disk, turned round its axis: a chamfer above and below, and a groove in the middle.
  const outline = [[0, -0.12], [0.59, -0.12], [0.62, -0.09], [0.62, -0.02], [0.6, -0.01], [0.6, 0.01], [0.62, 0.02], [0.62, 0.09], [0.59, 0.12], [0, 0.12]]
  const disk = new LatheGeometry(outline.map(([x, y]) => new Vector2(x, y)), 64)
  const steel = new MeshPhysicalMaterial({ color: '#5d6472', metalness: 0.5, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 0.8 })
  const core = new CylinderGeometry(0.55, 0.55, 0.08, 48)
  const cap = new CylinderGeometry(0.3, 0.33, 0.04, 48)
  const ring = new TorusGeometry(0.43, 0.018, 10, 64)
  const black = dark()
  const cores: MeshStandardMaterial[] = []
  const rings: MeshStandardMaterial[] = []
  const lift = (k: number) => TOP + 0.13 + k * 0.31
  xs.forEach((x) => {
    const top = hot(1.2)
    rings.push(top)
    const look = hot(1.4)
    cores.push(look)
    for (let k = 0; k < 3; k++) {
      const m = new Mesh(disk, steel)
      m.position.set(x, lift(k), 0)
      g.add(m)
      if (k === 2) continue
      const c = new Mesh(core, look)
      c.position.set(x, lift(k) + 0.155, 0)
      g.add(c)
    }
    const c = new Mesh(cap, black)
    c.position.set(x, lift(2) + 0.14, 0)
    const r = new Mesh(ring, top)
    r.rotation.x = Math.PI / 2
    r.position.set(x, lift(2) + 0.125, 0)
    g.add(c, r)
  })

  // Activity lights round the front of each disk.
  const per = 9
  const leds = new InstancedMesh(new BoxGeometry(0.05, 0.03, 0.012), new MeshBasicMaterial({ toneMapped: false }), xs.length * 3 * per)
  const o = new Object3D()
  for (let i = 0; i < leds.count; i++) {
    const a = ((i % per) - (per - 1) / 2) * 0.17 + 0.5
    const k = Math.floor(i / per) % 3
    o.position.set(xs[Math.floor(i / per / 3)] + Math.sin(a) * 0.622, lift(k) + 0.055, Math.cos(a) * 0.622)
    o.rotation.y = a
    o.updateMatrix()
    leds.setMatrixAt(i, o.matrix)
    leds.setColorAt(i, ON)
  }
  g.add(leds)

  return (time, out) => {
    floorLook.emissiveIntensity = 0.45 + out * 0.8
    cores.forEach((m, i) => { m.emissiveIntensity = 0.5 + ((1 + Math.sin(time * 2 + i * 1.1)) / 2) * 0.8 + out * 0.6 })
    rings.forEach((m, i) => { m.emissiveIntensity = 0.7 + ((1 + Math.sin(time * 1.5 + i * 2)) / 2) * 1.2 })
    for (let i = 0; i < leds.count; i++) leds.setColorAt(i, Math.sin(Math.floor(time * (3 + out * 5)) * 12.9 + i * 78.2) > 0 ? ON : OFF)
    leds.instanceColor!.needsUpdate = true
  }
}
