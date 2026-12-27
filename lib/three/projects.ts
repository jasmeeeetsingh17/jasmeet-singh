// One scene for each featured project, about what the project does.
import {
  BufferAttribute, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, IcosahedronGeometry,
  InstancedMesh, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, PointLight, Shape,
  ExtrudeGeometry, SphereGeometry, SRGBColorSpace, TextureLoader, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry, type Material,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ACCENT, hot, metal } from './look'
import type { Builder } from './scenes'
import { fuse, glow, word } from './sprites'

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const follow = (dt: number, speed: number) => 1 - Math.exp(-dt * speed)
const chance = (i: number) => { const s = Math.sin(i * 127.1) * 43758.5453; return s - Math.floor(s) }

const clay = (color: string, roughness = 0.55) => new MeshPhysicalMaterial({ color, roughness, metalness: 0.15, clearcoat: 0.35 })

function add(g: Object3D, geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0, turn = 0) {
  const m = new Mesh(geometry, material)
  m.position.set(x, y, z)
  m.rotation.z = turn
  g.add(m)
  return m
}
const block = (w: number, h: number, d: number, r = 0.015) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3))

function photo(src: string, done: (map: ReturnType<TextureLoader['load']>) => void) {
  const map = new TextureLoader().load(src, () => done(map))
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 8
  return map
}

/* TravelSphere: a little planet that rolls from one trip to the next while a plane circles it. */

const R = 1.35
// The trips' pictures in the 1360 x 850 screenshot: left edges, and the size they share.
const TRIPS = [72, 383, 694, 1005]
const SHOT = { w: 1360, h: 850, top: 571, wide: 283, tall: 180 }

export const planet: Builder<'planet'> = (scene, camera, { image, still }, redraw) => {
  const white = clay('#e9ebef')
  const grey = clay('#8a91a0')
  const deep = clay('#3a4150')
  const warm = clay('#ff7a4d')
  const lit = hot(1.1)

  const tilt = new Group()
  tilt.position.y = -1.45
  scene.add(tilt)
  const world = new Group()
  tilt.add(world)

  // The ground: facets pushed in and out, the low ones coloured as sea.
  const ground = new IcosahedronGeometry(R, 7)
  const at = ground.attributes.position
  const paint = new Float32Array(at.count * 3)
  const v = new Vector3()
  const tones = { sea: new Color('#141b2b'), land: new Color('#59606f'), high: new Color('#8b92a0') }
  const height = (p: Vector3) => Math.sin(p.x * 2.3 + 1) * Math.cos(p.y * 2.7) + Math.sin(p.z * 3.1 + p.x * 1.7) * 0.7
  for (let f = 0; f < at.count; f += 3) {
    let sum = 0
    for (let i = f; i < f + 3; i++) {
      v.fromBufferAttribute(at, i)
      const h = height(v)
      sum += h / 3
      v.multiplyScalar(h > 0 ? 1 + Math.min(0.035, h * 0.05) : 0.985)
      at.setXYZ(i, v.x, v.y, v.z)
    }
    const c = sum > 0.9 ? tones.high : sum > 0 ? tones.land : tones.sea
    for (let i = f; i < f + 3; i++) c.toArray(paint, i * 3)
  }
  ground.setAttribute('color', new BufferAttribute(paint, 3))
  ground.computeVertexNormals()
  world.add(new Mesh(ground, new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.6, metalness: 0.2 })))

  const palm = (g: Group, x: number, z: number, size: number) => {
    const top = new Vector3(x, 0.44 * size, z)
    add(g, new CylinderGeometry(0.02 * size, 0.034 * size, 0.44 * size, 7), grey, x, 0.22 * size, z)
    for (let i = 0; i < 7; i++) {
      // Each leaf goes up and out, then droops.
      const a = (i / 7) * Math.PI * 2 + 0.3
      const out = (r: number, y: number) => new Vector3(Math.cos(a) * r * size, y * size, Math.sin(a) * r * size).add(top)
      const leaf = new TubeGeometry(new CatmullRomCurve3([out(0, 0), out(0.11, 0.055), out(0.21, 0.02), out(0.27, -0.09)]), 8, 0.024 * size, 5)
      add(g, leaf, i % 2 ? warm : white)
    }
    add(g, new SphereGeometry(0.036 * size, 10, 8), deep, x, 0.43 * size, z)
  }
  const places: ((g: Group) => void)[] = [
    // Jaipur: the palace of winds, a stepped wall of small windows.
    (g) => {
      ;[[1.1, 0.24], [0.94, 0.17], [0.7, 0.16], [0.44, 0.14]].forEach(([w, h], k) => {
        const y = [0.12, 0.325, 0.49, 0.64][k]
        add(g, block(w, h, 0.26 - k * 0.03), warm, 0, y, 0)
        const n = Math.round(w / 0.155)
        for (let i = 0; i < n; i++) {
          const x = (i - (n - 1) / 2) * 0.15
          add(g, block(0.07, h * 0.55, 0.03), deep, x, y, 0.13 - k * 0.015)
          add(g, new SphereGeometry(0.036, 8, 6), white, x, y + h / 2 + 0.01, 0.07)
        }
      })
      for (const x of [-0.62, 0.62]) { add(g, new CylinderGeometry(0.06, 0.075, 0.42, 10), white, x, 0.21, 0); add(g, new SphereGeometry(0.08, 12, 8), lit, x, 0.45, 0) }
    },
    // Kerala: a houseboat between palms.
    (g) => {
      const hull = new Shape()
      hull.moveTo(-0.62, 0.17)
      hull.quadraticCurveTo(-0.4, 0, 0, 0).quadraticCurveTo(0.4, 0, 0.62, 0.17).lineTo(0.42, 0.13).lineTo(-0.42, 0.13)
      add(g, new ExtrudeGeometry(hull, { depth: 0.26, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 }), deep, 0, 0.02, -0.13)
      add(g, block(0.66, 0.16, 0.24), white, 0, 0.23, 0)
      const roof = add(g, new CylinderGeometry(0.16, 0.16, 0.78, 20), warm, 0, 0.31, 0, Math.PI / 2)
      roof.scale.set(0.6, 1, 0.95)
      for (const x of [-0.2, 0, 0.2]) add(g, block(0.1, 0.09, 0.02), lit, x, 0.23, 0.125)
      palm(g, -0.72, -0.1, 1.5)
      palm(g, 0.78, 0.05, 1.25)
    },
    // Goa: a sunshade, a deck chair and palms.
    (g) => {
      add(g, new CylinderGeometry(0.62, 0.7, 0.05, 28), white, 0, 0.02, 0)
      add(g, new CylinderGeometry(0.014, 0.014, 0.52, 8), grey, 0, 0.28, 0, -0.12)
      add(g, new ConeGeometry(0.36, 0.17, 10), warm, 0.03, 0.57, 0, -0.12)
      add(g, block(0.34, 0.03, 0.15), lit, 0.2, 0.12, 0.2)
      add(g, block(0.2, 0.03, 0.15), lit, 0.42, 0.19, 0.2, 0.9)
      add(g, new SphereGeometry(0.06, 14, 10), warm, -0.24, 0.1, 0.26)
      palm(g, -0.5, -0.1, 1.6)
      palm(g, 0.62, -0.18, 1.35)
    },
    // Kashmir: snow on the mountains and a boat on the lake.
    (g) => {
      ;[[-0.42, 0.62, 0.36], [0.06, 0.9, 0.46], [0.5, 0.56, 0.34]].forEach(([x, h, r], i) => {
        add(g, new ConeGeometry(r, h, 6), grey, x, h / 2, -0.12 + i * 0.03)
        add(g, new ConeGeometry(r * 0.42, h * 0.42, 6), white, x, h * 0.8, -0.12 + i * 0.03)
      })
      for (let i = 0; i < 5; i++) add(g, new ConeGeometry(0.06, 0.2, 6), deep, -0.62 + i * 0.3, 0.12, 0.24)
      add(g, block(0.34, 0.05, 0.12), warm, 0.12, 0.07, 0.36)
      add(g, block(0.13, 0.08, 0.1), lit, 0.12, 0.13, 0.36)
    },
  ]
  const stamp = new MeshBasicMaterial({ color: '#10131a', toneMapped: false })
  const px = 1.5 / SHOT.wide
  const stops = places.map((build, i) => {
    const arm = new Group()
    arm.rotation.z = -i * (Math.PI / 2)
    const place = new Group()
    place.position.y = R - 0.01
    build(place)
    fuse(place)
    // Its picture from the site, standing behind it like a postcard.
    const card = new Group()
    card.position.set(0, R + 1, -0.42)
    card.add(new Mesh(new RoundedBoxGeometry(1.6, SHOT.tall * px + 0.1, 0.05, 3, 0.025), white))
    const face = new PlaneGeometry(1.5, SHOT.tall * px)
    const uv = face.attributes.uv
    for (let n = 0; n < uv.count; n++) uv.setXY(n, (TRIPS[i] + uv.getX(n) * SHOT.wide) / SHOT.w, 1 - (SHOT.top + (1 - uv.getY(n)) * SHOT.tall) / SHOT.h)
    const front = new Mesh(face, stamp)
    front.position.z = 0.03
    card.add(front)
    arm.add(place, card)
    world.add(arm)
    return { card, place, level: 0 }
  })
  photo(image, (map) => { stamp.map = map; stamp.color.set('#ffffff'); stamp.needsUpdate = true; redraw() })

  // Trees between the places, and clouds.
  const trees = new Group()
  for (let i = 0; i < 26; i++) {
    const a = Math.PI / 4 + (i % 4) * (Math.PI / 2) + (chance(i) - 0.5) * 0.62
    const b = (chance(i + 50) - 0.35) * 0.9
    v.set(Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b))
    const size = 0.6 + chance(i + 90) * 0.7
    const t = add(trees, new IcosahedronGeometry(0.085 * size, 1), i % 4 ? grey : warm)
    t.position.copy(v).multiplyScalar(R + 0.05 * size)
    t.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), v)
  }
  fuse(trees)
  world.add(trees)
  const sky = new Group()
  tilt.add(sky)
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257 + 0.4
    const cloud = new Group()
    cloud.position.set(Math.sin(a) * (R + 0.62), Math.cos(a) * (R + 0.62), -0.7 - (i % 2) * 0.2)
    ;[[0, 0, 0.12], [0.13, -0.02, 0.09], [-0.13, -0.02, 0.085]].forEach(([x, y, s]) => add(cloud, new IcosahedronGeometry(s, 1), white, x, y))
    fuse(cloud)
    sky.add(cloud)
  }

  // The plane.
  const orbit = new Group()
  tilt.add(orbit)
  const plane = new Group()
  add(plane, new CylinderGeometry(0.055, 0.035, 0.46, 12), white, 0, 0, 0, -Math.PI / 2)
  add(plane, new SphereGeometry(0.055, 12, 10), white, 0.23, 0, 0)
  add(plane, block(0.13, 0.02, 0.66), white, 0.02, 0, 0)
  add(plane, block(0.08, 0.018, 0.26), warm, -0.21, 0.01, 0)
  add(plane, block(0.09, 0.15, 0.02), warm, -0.21, 0.08, 0)
  fuse(plane)
  plane.scale.setScalar(1.25)
  const FLY = R + 1.02
  plane.position.y = FLY
  plane.rotation.x = 0.5
  const trail = new Mesh(new TorusGeometry(FLY, 0.011, 6, 60, 1.1), new MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.75, toneMapped: false }))
  trail.rotation.z = Math.PI / 2 + 0.13
  orbit.add(plane, trail)
  orbit.position.z = 0.75

  const halo = glow(7.5)
  halo.position.set(0, -0.6, -2.5)
  halo.material.opacity = 0.4
  scene.add(halo)

  world.userData.id = 'planet'
  let goal = 0 // counted in quarter turns
  let roll = still ? 0 : 0.9
  let held = 0
  let rest = 0
  return {
    targets: [world],
    tap(id) { if (id) { goal = Math.round(goal) + 1; rest = 0; if (still) redraw() } },
    drag(dx) { held = 0.25; rest = 0; roll -= dx * 0.008; goal = Math.round(roll / (Math.PI / 2)) },
    fit(aspect) { camera.position.set(0, 0.45, Math.max(8.5, 12.6 / aspect)); camera.lookAt(0, 0.12, 0) },
    update({ dt, time: t, pointer }) {
      held -= dt
      rest += dt
      if (!still && rest > 5) { rest = 0; goal += 1 }
      if (held <= 0) roll += (goal * (Math.PI / 2) - roll) * follow(dt, still ? 99 : 2.6)
      world.rotation.z = roll
      const front = ((Math.round(roll / (Math.PI / 2)) % 4) + 4) % 4
      stops.forEach((s, i) => {
        s.level += ((i === front ? 1 : 0) - s.level) * follow(dt, still ? 99 : 5)
        s.card.scale.setScalar(0.45 + s.level * 0.55)
        s.card.position.y = R + 0.62 + s.level * 0.62 + Math.sin(t * 1.1 + i) * 0.02
        s.place.scale.setScalar(0.82 + s.level * 0.3)
      })
      sky.rotation.z = t * 0.05
      orbit.rotation.z = -t * 0.5
      tilt.rotation.x += (0.16 + pointer.y * 0.1 - tilt.rotation.x) * follow(dt, 4)
      tilt.rotation.y += (pointer.x * 0.3 - tilt.rotation.y) * follow(dt, 4)
    },
  }
}

/* CampusFlow: a small campus where each database table is a building, joined by paths. */

const SPOTS: Record<string, [number, number]> = { departments: [-3.3, -0.85], subjects: [-1.65, 1], classes: [0, -0.85], enrollments: [3.3, -0.85], user: [1.65, 1] }

// How high each building's name floats.
const TOPS: Record<string, number> = { departments: 1.4, subjects: 1.08, classes: 1.82, enrollments: 1.4, user: 1.12 }

type Skin = { wall: Material; trim: Material; glass: Material; roof: Material }
const BUILDINGS: Record<string, (g: Group, s: Skin) => void> = {
  // A hall with columns.
  departments(g, { wall, trim, glass, roof }) {
    add(g, block(1.3, 0.1, 0.95), trim, 0, 0.05, 0)
    add(g, block(1.05, 0.62, 0.6), wall, 0, 0.41, -0.08)
    for (let i = 0; i < 5; i++) add(g, new CylinderGeometry(0.045, 0.05, 0.62, 12), trim, (i - 2) * 0.25, 0.41, 0.33)
    for (let i = 0; i < 4; i++) add(g, block(0.12, 0.34, 0.02), glass, (i - 1.5) * 0.25, 0.4, 0.23)
    const gable = new Shape()
    gable.moveTo(-0.66, 0)
    gable.lineTo(0.66, 0).lineTo(0, 0.32)
    add(g, new ExtrudeGeometry(gable, { depth: 0.86, bevelEnabled: false }), roof, 0, 0.73, -0.43)
  },
  // A library made of books.
  subjects(g, { wall, trim, glass, roof }) {
    ;[[1.15, 0.2, 0], [1, 0.17, 0.18], [1.08, 0.2, -0.14], [0.86, 0.16, 0.1]].reduce((y, [w, h, turn], i) => {
      const book = new Group()
      add(book, block(w - 0.06, h - 0.07, 0.68), trim, 0.02)
      for (const side of [-1, 1]) add(book, block(w, 0.035, 0.76), i % 2 ? roof : wall, 0, side * (h / 2 - 0.018))
      add(book, block(0.04, h, 0.76), i % 2 ? roof : wall, -w / 2 + 0.02)
      add(book, block(0.05, h * 0.4, 0.2), glass, -w / 2 + 0.01, 0, 0.12)
      add(book, block(0.18, h * 0.42, 0.02), glass, 0.22, 0, 0.335)
      book.position.set(0, y + h / 2, 0)
      book.rotation.y = turn
      book.updateMatrix()
      ;[...book.children].forEach((c) => { c.updateMatrix(); c.applyMatrix4(book.matrix); g.add(c) })
      return y + h
    }, 0)
  },
  // A classroom block with a clock tower.
  classes(g, { wall, trim, glass, roof }) {
    add(g, block(1.5, 0.72, 0.62), wall, 0, 0.36, 0)
    add(g, block(1.58, 0.06, 0.7), roof, 0, 0.75, 0)
    for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) if (i < 2 || i > 3) add(g, block(0.15, 0.19, 0.02), glass, (i - 2.5) * 0.25, 0.22 + r * 0.3, 0.32)
    add(g, block(0.42, 1.12, 0.5), wall, 0, 0.56, 0.12)
    add(g, new ConeGeometry(0.36, 0.34, 4), roof, 0, 1.29, 0.12).rotation.y = Math.PI / 4
    add(g, new CylinderGeometry(0.13, 0.13, 0.03, 24), glass, 0, 0.92, 0.38).rotation.x = Math.PI / 2
    add(g, block(0.17, 0.3, 0.02), glass, 0, 0.16, 0.38)
    add(g, block(0.018, 0.09, 0.02), trim, 0, 0.955, 0.402)
    add(g, block(0.07, 0.018, 0.02), trim, 0.03, 0.92, 0.402)
  },
  // A gate that every student passes through.
  enrollments(g, { wall, trim, glass, roof }) {
    for (const x of [-0.5, 0.5]) { add(g, block(0.26, 0.82, 0.36), wall, x, 0.41, 0); add(g, new SphereGeometry(0.1, 14, 10), glass, x, 0.93, 0) }
    const arch = add(g, new TorusGeometry(0.5, 0.07, 10, 28, Math.PI), roof, 0, 0.78, 0)
    arch.scale.set(1, 0.7, 1.6)
    add(g, block(0.74, 0.16, 0.08), trim, 0, 0.74, 0)
    for (let i = 0; i < 5; i++) add(g, block(0.09, 0.05, 0.02), glass, (i - 2) * 0.13, 0.74, 0.045)
    add(g, block(0.7, 0.025, 0.7), trim, 0, 0.02, 0.1)
  },
  // A student, a teacher and an admin.
  user(g, { wall, trim, glass, roof }) {
    add(g, new CylinderGeometry(0.72, 0.76, 0.08, 36), trim, 0, 0.04, 0)
    ;[[-0.38, 0.12, 0.82], [0, -0.1, 1.12], [0.38, 0.12, 0.92]].forEach(([x, z, s], i) => {
      add(g, new CylinderGeometry(0.09 * s, 0.17 * s, 0.42 * s, 18), i === 1 ? roof : wall, x, 0.08 + 0.21 * s, z)
      add(g, new SphereGeometry(0.125 * s, 20, 14), trim, x, 0.08 + 0.53 * s, z)
      add(g, block(0.09, 0.05, 0.03), glass, x, 0.08 + 0.27 * s, z + 0.135 * s)
    })
    add(g, block(0.3, 0.025, 0.3), wall, 0, 0.83, -0.1)
  },
}

export const campus: Builder<'campus'> = (scene, camera, { tables, still, narrow }) => {
  const root = new Group()
  scene.add(root)
  const wide = narrow ? 0.8 : 1 // phones get a tighter campus, so it shows larger
  const spot = (name: string): [number, number] => [SPOTS[name][0] * wide, SPOTS[name][1]]
  const lawn = new Mesh(new RoundedBoxGeometry(9 * wide, 0.2, 4.1, 4, 0.09), metal())
  lawn.material.color.set('#2a2f39')
  lawn.material.roughness = 0.6
  lawn.material.clearcoat = 0
  lawn.position.y = -0.1
  root.add(lawn)
  const rim = new Mesh(new RoundedBoxGeometry(9 * wide + 0.03, 0.035, 4.13, 3, 0.015), hot(0.7))
  rim.position.y = -0.12
  root.add(rim)

  const nodes = tables.map(({ name }) => {
    const g = new Group()
    g.userData.id = name
    const wall = clay('#aab0bc')
    const roof = clay('#5b6372')
    const glass = hot(0.15)
    BUILDINGS[name](g, { wall, trim: clay('#e2e5ea'), glass, roof })
    fuse(g)
    // An unseen box, so a click in a gap, such as the gate's opening, still counts.
    add(g, block(1.4, TOPS[name] - 0.2, 1), glass, 0, TOPS[name] / 2 - 0.1, 0).visible = false
    const [x, z] = spot(name)
    g.position.set(x, 0, z)
    const text = word(name, narrow ? 0.42 : 0.32)
    text.position.set(x, TOPS[name] + (narrow ? 0.12 : 0.05), z)
    text.renderOrder = 2
    text.material.depthTest = false
    text.userData.id = name
    root.add(g, text)
    return { name, g, roof, glass, text, level: 0 }
  })

  // Trees round the edge.
  const trees = new Group()
  for (let i = 0; i < 16; i++) {
    const x = (-4.2 + (i / 15) * 8.4) * wide
    const size = 0.8 + chance(i) * 0.5
    const z = -1.8 + (chance(i + 9) - 0.5) * 0.14
    add(trees, new ConeGeometry(0.11 * size, 0.36 * size, 7), i % 6 ? clayTree : warmTree, x, 0.2 * size, z)
  }
  fuse(trees)
  root.add(trees)

  // The paths are the foreign keys.
  const edges = tables.flatMap((t) => t.links.map((to) => {
    const [ax, az] = spot(t.name)
    const [bx, bz] = spot(to)
    const bend = new Vector3((ax + bx) / 2, 0.03, (az + bz) / 2 + (Math.abs(az - bz) < 0.1 ? 0.7 : 0))
    const curve = new CatmullRomCurve3([new Vector3(ax, 0.03, az), bend, new Vector3(bx, 0.03, bz)])
    const line = new Mesh(new TubeGeometry(curve, 40, 0.045, 8), new MeshStandardMaterial({ color: '#7b8291', emissive: ACCENT, emissiveIntensity: 0, roughness: 0.5 }))
    line.scale.y = 0.4
    const packets = [glow(0.55), glow(0.55)]
    root.add(line, ...packets)
    return { from: t.name, to, curve, line, packets, level: 0 }
  }))

  const under = glow(11)
  under.position.set(0, -0.8, -3)
  under.material.opacity = 0.28
  scene.add(under)
  const lamp = new PointLight(ACCENT, 0, 4)
  root.add(lamp)

  let active = 'classes'
  let over: string | null = null
  let turn = 0
  const grey = new Color('#b4bac5')
  const white = new Color('#ffffff')
  const slate = new Color('#5b6372')
  const orange = new Color(ACCENT)
  const linked = (n: string) => edges.some((e) => (e.from === active && e.to === n) || (e.to === active && e.from === n))
  return {
    targets: nodes.flatMap((n): Object3D[] => [n.g, n.text]),
    set(name) { active = name },
    hover(id) { over = id },
    drag(dx) { turn = clamp(turn + dx * 0.006, -1.1, 1.1) },
    fit(aspect) {
      const far = Math.max(11.2, (narrow ? 16.6 : 20.5) / aspect)
      camera.position.set(0, far * 0.5, far * 0.87)
      camera.lookAt(0, 0.32, 0.1)
    },
    update({ dt, time: t, pointer }) {
      const k = follow(dt, still ? 99 : 6)
      turn += (0 - turn) * follow(dt, 0.6)
      root.rotation.y += (pointer.x * 0.14 + turn - root.rotation.y) * k
      root.position.y = Math.sin(t * 0.8) * 0.04
      nodes.forEach((n) => {
        const goal = n.name === active ? 1 : linked(n.name) ? 0.4 : over === n.name ? 0.25 : 0
        n.level += (goal - n.level) * k
        n.g.scale.setScalar(1 + n.level * 0.16)
        n.glass.emissiveIntensity = 0.12 + n.level * 2 + (n.name === active ? Math.sin(t * 2.4) * 0.25 : 0)
        n.roof.color.copy(slate).lerp(orange, n.name === active ? n.level : 0)
        n.text.material.color.copy(grey).lerp(white, clamp(n.level * 2.5, 0, 1))
        if (n.name === active) {
          lamp.position.lerp(v0.set(n.g.position.x, 1.6, n.g.position.z + 1.1), k)
          lamp.intensity = n.level * 4
        }
      })
      edges.forEach((e, i) => {
        const on = e.from === active || e.to === active
        e.level += ((on ? 1 : 0) - e.level) * k
        e.line.material.emissiveIntensity = e.level * 1.1
        e.packets.forEach((s, n) => {
          const p = (t * 0.26 + i * 0.23 + n * 0.5) % 1
          e.curve.getPoint(p, s.position)
          s.position.y = 0.12
          s.material.opacity = e.level * Math.min(1, p * 6, (1 - p) * 6)
        })
      })
    },
  }
}
const v0 = new Vector3()
const clayTree = clay('#454c5a')
const warmTree = clay('#ff7a4d')

/* Movie App: a small cinema whose curtains open on the app. */

export const cinema: Builder<'cinema'> = (scene, camera, { image, still }, redraw) => {
  const root = new Group()
  scene.add(root)
  const wall = clay('#1c2029', 0.7)
  const trim = metal()
  const gold = hot(0.9)
  const [SW, SH] = [4.4, 2.75]

  // The stage, its frame and the screen.
  const set = new Group()
  add(set, block(6.4, 0.24, 1.3, 0.04), trim, 0, -0.32, -1.3)
  add(set, block(6.42, 0.03, 1.32), gold, 0, -0.24, -1.3)
  add(set, block(6.4, 0.42, 0.4, 0.05), trim, 0, SH + 0.28, -1.5)
  add(set, block(5.9, 0.035, 0.03), gold, 0, SH + 0.14, -1.29)
  for (const x of [-3.05, 3.05]) add(set, block(0.34, SH + 0.5, 0.4, 0.05), trim, x, SH / 2 - 0.02, -1.5)
  add(set, block(6, SH + 0.3, 0.08), wall, 0, SH / 2, -1.95)
  fuse(set)
  root.add(set)
  const bulbs = new InstancedMesh(new SphereGeometry(0.05, 10, 8), new MeshBasicMaterial({ toneMapped: false }), 21)
  const o = new Object3D()
  for (let i = 0; i < 21; i++) {
    o.position.set((i - 10) * 0.29, SH + 0.3, -1.28)
    o.updateMatrix()
    bulbs.setMatrixAt(i, o.matrix)
    bulbs.setColorAt(i, new Color(ACCENT))
  }
  root.add(bulbs)
  const film = new MeshBasicMaterial({ color: '#0b0c0f', toneMapped: false })
  const sheet = new PlaneGeometry(SW, SH, 24, 1)
  const bend = sheet.attributes.position
  for (let i = 0; i < bend.count; i++) bend.setZ(i, (bend.getX(i) / SW) ** 2 * 0.5) // a gentle curve
  const screen = new Mesh(sheet, film)
  screen.position.set(0, SH / 2 + 0.02, -1.85)
  root.add(screen)
  photo(image, (map) => { film.map = map; film.needsUpdate = true; redraw() })

  // Curtains: cloth with folds, gathered to the sides as they open.
  const velvet = new MeshPhysicalMaterial({ color: '#d9431c', roughness: 0.62, sheen: 1, sheenColor: new Color('#ff9a70'), side: DoubleSide })
  const curtains = [-1, 1].map((side) => {
    const cloth = new PlaneGeometry(2.92, SH + 0.24, 110, 1)
    const p = cloth.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 1.46) * 13.5) * 0.075)
    cloth.computeVertexNormals()
    cloth.translate(-side * 1.46, 0, 0)
    const m = new Mesh(cloth, velvet)
    m.position.set(side * 2.92, SH / 2, -1.32)
    root.add(m)
    return m
  })

  // Three rows of seats, seen from the back.
  const seats = [5, 6, 7].flatMap((n, row) => Array.from({ length: n + 2 }, (_, i) => ({ x: (i - (n + 1) / 2) * 0.6, y: -0.62 + row * 0.12, z: 0.35 + row * 0.85 })))
  const back = new InstancedMesh(new RoundedBoxGeometry(0.5, 0.56, 0.13, 4, 0.06), clay('#e2572f', 0.7), seats.length)
  const base = new InstancedMesh(new RoundedBoxGeometry(0.46, 0.13, 0.42, 3, 0.05), clay('#7d2812', 0.6), seats.length)
  const arms = new InstancedMesh(new RoundedBoxGeometry(0.07, 0.36, 0.4, 2, 0.03), clay('#2c313c'), seats.length)
  seats.forEach(({ x, y, z }, i) => {
    o.rotation.set(0.14, 0, 0)
    o.position.set(x, y + 0.2, z)
    o.updateMatrix()
    back.setMatrixAt(i, o.matrix)
    o.rotation.set(0, 0, 0)
    o.position.set(x, y, z - 0.24)
    o.updateMatrix()
    base.setMatrixAt(i, o.matrix)
    o.position.set(x + 0.3, y, z - 0.18)
    o.updateMatrix()
    arms.setMatrixAt(i, o.matrix)
  })
  const floor = new Group()
  for (let row = 0; row < 3; row++) add(floor, block(6.4, 0.16, 0.86, 0.03), wall, 0, -0.78 + row * 0.12, 0.22 + row * 0.85)
  add(floor, block(6.4, 0.16, 0.9, 0.03), wall, 0, -0.84, -0.3)
  fuse(floor)
  root.add(back, base, arms, floor)

  const lamp = new PointLight('#a9b6ff', 0, 9)
  lamp.position.set(0, 1.5, -0.2)
  root.add(lamp)
  const warmth = new PointLight(ACCENT, 9, 7)
  warmth.position.set(0, 3.4, 0.4)
  root.add(warmth)
  const halo = glow(9)
  halo.position.set(0, 1.2, -3.4)
  halo.material.opacity = 0.35
  scene.add(halo)

  root.userData.id = 'cinema'
  let open = still ? 1 : 0
  let shut = false
  let turn = 0
  const on = new Color('#ffd9c7')
  const off = new Color('#7a2a12')
  return {
    targets: [root],
    tap(id) { if (id) shut = !shut },
    drag(dx) { turn = clamp(turn + dx * 0.006, -0.9, 0.9) },
    fit(aspect) { camera.position.set(0, 2.1, Math.max(11, 16.8 / aspect)); camera.lookAt(0, 1.12, -0.6) },
    update({ dt, time: t, pointer, progress: p }) {
      const goal = shut ? 0 : still ? 1 : clamp((p - 0.45) / 0.4, 0, 1)
      open += (goal - open) * follow(dt, still ? 99 : 2.6)
      const e = open * open * (3 - 2 * open)
      curtains.forEach((c, i) => {
        c.scale.set(1 - e * 0.8, 1, 1 + e * 0.9)
        c.rotation.y = Math.sin(t * 0.9 + i * 2) * 0.012
      })
      film.color.setScalar(film.map ? 0.12 + e * 0.88 : 0.05)
      lamp.intensity = e * 13
      warmth.intensity = 14 - e * 8
      for (let i = 0; i < 21; i++) bulbs.setColorAt(i, still || (i + Math.floor(t * 4)) % 3 ? on : off)
      bulbs.instanceColor!.needsUpdate = true
      turn += (0 - turn) * follow(dt, 0.9)
      root.rotation.y += (-0.24 + pointer.x * 0.2 + turn - root.rotation.y) * follow(dt, 5)
      root.rotation.x += (pointer.y * 0.05 - root.rotation.x) * follow(dt, 5)
    },
  }
}
