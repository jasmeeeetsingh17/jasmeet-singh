// One scene for each featured project, about what the project does.
import {
  BufferAttribute, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, DoubleSide, Group, IcosahedronGeometry,
  InstancedMesh, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, Object3D, PlaneGeometry, PointLight, Shape,
  ExtrudeGeometry, SphereGeometry, SRGBColorSpace, TextureLoader, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry, type Material,
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ACCENT, hot, inks, isLight, metal } from './look'
import type { Builder } from './scenes'
import { fuse, glow, word } from './sprites'

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const follow = (dt: number, speed: number) => 1 - Math.exp(-dt * speed)

const clay = (color: string, roughness = 0.55) => new MeshPhysicalMaterial({ color, roughness, metalness: 0.15, clearcoat: 0.35 })

function add(g: Object3D, geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0, turn = 0) {
  const m = new Mesh(geometry, material)
  m.position.set(x, y, z)
  m.rotation.z = turn
  g.add(m)
  return m
}
const block = (w: number, h: number, d: number, r = 0.015) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3))

export function photo(src: string, done: (map: ReturnType<TextureLoader['load']>) => void) {
  const map = new TextureLoader().load(src, () => done(map))
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 8
  return map
}

/* TravelSphere: a globe that turns to the next trip while a plane circles it. */

const R = 1.55
// The trips' pictures in the 1360 x 850 screenshot: left edges, and the size they share.
const TRIPS = [72, 383, 694, 1005]
const SHOT = { w: 1360, h: 850, top: 571, wide: 283, tall: 180 }

export const planet: Builder<'planet'> = (scene, camera, { image, still }, redraw) => {
  const white = clay('#e9ebef')
  const warm = clay('#ff6a3d')
  const root = new Group()
  scene.add(root)

  const world = new Group()
  world.position.y = -1.15
  world.userData.id = 'planet'
  root.add(world)
  const ground = new IcosahedronGeometry(R, 5)
  const at = ground.attributes.position
  const paint = new Float32Array(at.count * 3)
  const land = new Color('#8d94a2')
  const sea = new Color('#262c38')
  for (let f = 0; f < at.count; f += 3) {
    const [x, y, z] = [at.getX(f), at.getY(f), at.getZ(f)]
    const c = Math.sin(x * 2 + 1) * Math.cos(y * 2.3) + Math.sin(z * 2.6 + x * 1.5) * 0.7 > 0.15 ? land : sea
    for (let i = f; i < f + 3; i++) c.toArray(paint, i * 3)
  }
  ground.setAttribute('color', new BufferAttribute(paint, 3))
  world.add(new Mesh(ground, new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.6, metalness: 0.2 })))

  // One pin for each trip, a quarter turn apart.
  const pins = TRIPS.map((_, i) => {
    const arm = new Group()
    arm.rotation.z = -i * (Math.PI / 2)
    const pin = new Group()
    pin.position.y = R - 0.02
    add(pin, new ConeGeometry(0.11, 0.3, 20), warm, 0, 0.15, 0).rotation.x = Math.PI
    add(pin, new SphereGeometry(0.15, 24, 16), warm, 0, 0.38, 0)
    add(pin, new SphereGeometry(0.06, 16, 12), white, 0, 0.38, 0.12)
    arm.add(pin)
    world.add(arm)
    return pin
  })

  // The trip's picture from the site. It flips over to change.
  const card = new Group()
  card.position.y = 1.62
  const px = 2 / SHOT.wide
  card.add(new Mesh(new RoundedBoxGeometry(2.12, SHOT.tall * px + 0.12, 0.06, 3, 0.03), white))
  const print = new MeshBasicMaterial({ color: '#10131a', toneMapped: false })
  const pictures = TRIPS.map((left) => {
    const face = new PlaneGeometry(2, SHOT.tall * px)
    const uv = face.attributes.uv
    for (let n = 0; n < uv.count; n++) uv.setXY(n, (left + uv.getX(n) * SHOT.wide) / SHOT.w, 1 - (SHOT.top + (1 - uv.getY(n)) * SHOT.tall) / SHOT.h)
    const m = new Mesh(face, print)
    m.position.z = 0.035
    card.add(m)
    return m
  })
  root.add(card)
  photo(image, (map) => { print.map = map; print.color.set('#ffffff'); print.needsUpdate = true; redraw() })

  // Clouds drift round it on their own.
  const sky = new Group()
  sky.position.copy(world.position)
  const puff = new MeshPhysicalMaterial({ color: '#f4f6fa', roughness: 0.9 })
  for (const [a, up, size] of [[0.5, 0.5, 1], [2.1, -0.2, 0.8], [3.7, 0.7, 0.9], [5.2, 0.1, 1.1]]) {
    const cloud = new Group()
    for (const [x, y, r] of [[-0.17, 0, 0.11], [0, 0.05, 0.16], [0.17, 0, 0.12]]) add(cloud, new SphereGeometry(r * size, 20, 14), puff, x * size, y * size, 0)
    fuse(cloud)
    cloud.position.setFromSphericalCoords(R + 0.3, Math.PI / 2 - up, a)
    cloud.rotation.y = a
    sky.add(cloud)
  }
  const air = new Mesh(new SphereGeometry(R + 0.13, 48, 32), new MeshPhysicalMaterial({ color: '#9db8ff', transparent: true, opacity: 0.07, roughness: 0.1, depthWrite: false }))
  air.position.copy(world.position)
  root.add(sky, air)

  const orbit = new Group()
  orbit.position.set(0, -1.15, 0.7)
  const plane = new Group()
  add(plane, new CylinderGeometry(0.07, 0.04, 0.55, 14), white, 0, 0, 0, -Math.PI / 2)
  add(plane, new SphereGeometry(0.07, 14, 10), white, 0.275, 0, 0)
  add(plane, block(0.16, 0.025, 0.8), white, 0.02, 0, 0)
  add(plane, block(0.1, 0.18, 0.025), warm, -0.25, 0.1, 0)
  fuse(plane)
  plane.position.y = R + 0.75
  plane.rotation.x = 0.5
  const trail = new Mesh(new TorusGeometry(R + 0.75, 0.012, 6, 60, 0.9), new MeshBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.7, toneMapped: false }))
  trail.rotation.z = Math.PI / 2 + 0.14
  orbit.add(plane, trail)
  root.add(orbit)

  const halo = glow(7.5)
  halo.position.set(0, -0.4, -2.5)
  halo.material.opacity = 0.35
  scene.add(halo)

  let goal = 0 // counted in quarter turns
  let roll = still ? 0 : 0.9
  let held = 0
  let rest = 0
  return {
    targets: [world, card],
    tap() { goal = Math.round(goal) + 1; rest = 0 },
    drag(dx) { held = 0.25; rest = 0; roll -= dx * 0.008; goal = Math.round(roll / (Math.PI / 2)) },
    fit(aspect) { camera.position.set(0, 0.6, Math.max(9.2, 13 / aspect)); camera.lookAt(0, 0.4, 0) },
    update({ dt, time: t, pointer }) {
      held -= dt
      rest += dt
      if (!still && rest > 5) { rest = 0; goal += 1 }
      if (held <= 0) roll += (goal * (Math.PI / 2) - roll) * follow(dt, still ? 99 : 2.6)
      world.rotation.z = roll
      const quarter = roll / (Math.PI / 2)
      const near = Math.round(quarter)
      const front = ((near % 4) + 4) % 4
      pictures.forEach((m, i) => { m.visible = i === front })
      // Edge-on exactly when the picture changes.
      card.rotation.y = (quarter - near) * Math.PI
      card.position.y = 1.62 + Math.sin(t * 1.1) * 0.03
      pins.forEach((pin, i) => pin.scale.setScalar(pin.scale.x + ((i === front ? 1.15 : 0.8) - pin.scale.x) * follow(dt, still ? 99 : 6)))
      orbit.rotation.z = -t * 0.45
      sky.rotation.y = t * 0.12
      root.rotation.x += (0.08 + pointer.y * 0.08 - root.rotation.x) * follow(dt, 4)
      root.rotation.y += (pointer.x * 0.25 - root.rotation.y) * follow(dt, 4)
    },
  }
}

/* CampusFlow: a small campus where each database table is a building, joined by paths. */

const SPOTS: Record<string, [number, number]> = { departments: [-3.3, -0.85], subjects: [-1.65, 1], classes: [0, -0.85], enrollments: [3.3, -0.85], user: [1.65, 1] }

// How high each building's name floats.
const TOPS: Record<string, number> = { departments: 1.4, subjects: 1.16, classes: 1.82, enrollments: 1.38, user: 1.3 }

type Skin = { wall: Material; roof: Material }
const BUILDINGS: Record<string, (g: Group, s: Skin) => void> = {
  // A hall.
  departments(g, { wall, roof }) {
    add(g, block(1.2, 0.7, 0.8, 0.04), wall, 0, 0.35, 0)
    for (const x of [-0.39, -0.13, 0.13, 0.39]) add(g, new CylinderGeometry(0.045, 0.045, 0.62, 14), roof, x, 0.33, 0.44)
    const gable = new Shape()
    gable.moveTo(-0.7, 0)
    gable.lineTo(0.7, 0).lineTo(0, 0.4)
    add(g, new ExtrudeGeometry(gable, { depth: 0.9, bevelEnabled: false }), roof, 0, 0.7, -0.45)
  },
  // Three books.
  subjects(g, { wall, roof }) {
    ;[[1.2, -0.08], [1.05, 0.16], [1.15, -0.12]].forEach(([w, turn], i) => { add(g, block(w, 0.24, 0.8, 0.05), i === 1 ? roof : wall, 0, 0.12 + i * 0.25, 0).rotation.y = turn })
  },
  // A school with a tower.
  classes(g, { wall, roof }) {
    add(g, block(1.5, 0.65, 0.7, 0.04), wall, 0, 0.325, 0)
    add(g, block(0.5, 1.1, 0.6, 0.04), wall, 0, 0.55, 0.1)
    for (const x of [-0.58, -0.38, 0.38, 0.58]) add(g, block(0.11, 0.26, 0.03), roof, x, 0.36, 0.35)
    add(g, block(0.2, 0.36, 0.03), roof, 0, 0.18, 0.4)
    add(g, new ConeGeometry(0.46, 0.42, 4), roof, 0, 1.31, 0.1).rotation.y = Math.PI / 4
  },
  // A gate.
  enrollments(g, { wall, roof }) {
    for (const x of [-0.48, 0.48]) add(g, block(0.26, 0.9, 0.4, 0.04), wall, x, 0.45, 0)
    add(g, block(1.4, 0.24, 0.5, 0.04), roof, 0, 1.02, 0)
  },
  // A person.
  user(g, { wall, roof }) {
    add(g, new CylinderGeometry(0.16, 0.38, 0.7, 32), wall, 0, 0.35, 0)
    add(g, new SphereGeometry(0.25, 32, 20), roof, 0, 0.84, 0)
  },
}

export const campus: Builder<'campus'> = (scene, camera, { tables, still, narrow }) => {
  const root = new Group()
  scene.add(root)
  const wide = narrow ? 0.8 : 1 // phones get a tighter campus, so it shows larger
  const spot = (name: string): [number, number] => [SPOTS[name][0] * wide, SPOTS[name][1]]
  const lawn = new Mesh(new RoundedBoxGeometry(9 * wide, 0.2, 4.1, 4, 0.09), metal())
  lawn.material.color.set(isLight() ? '#c4c9d2' : '#2a2f39')
  if (isLight()) lawn.material.metalness = 0.1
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
    const wall = clay('#c3c8d2')
    const roof = clay('#6d7585')
    BUILDINGS[name](g, { wall, roof })
    fuse(g)
    // An unseen box, so a click in a gap, such as the gate's opening, still counts.
    add(g, block(1.4, TOPS[name] - 0.2, 1), wall, 0, TOPS[name] / 2 - 0.1, 0).visible = false
    const [x, z] = spot(name)
    g.position.set(x, 0, z)
    const text = word(name, narrow ? 0.42 : 0.32)
    text.position.set(x, TOPS[name] + (narrow ? 0.12 : 0.05), z)
    text.renderOrder = 2
    text.material.depthTest = false
    text.userData.id = name
    root.add(g, text)
    return { name, g, roof, text, level: 0 }
  })

  // Trees round the edge.
  const trees = new Group()
  const leaf = clay('#5d6675', 0.7)
  const bark = clay('#3a404c')
  for (const [x, z, s] of [[-4.1, 1.5, 1], [-3.4, 1.65, 0.75], [4.1, 1.5, 1], [3.5, 1.7, 0.7], [4.15, -1.6, 0.7], [-4.2, -1.65, 0.75]]) {
    add(trees, new CylinderGeometry(0.035 * s, 0.045 * s, 0.24 * s, 10), bark, x * wide, 0.12 * s, z)
    add(trees, new IcosahedronGeometry(0.24 * s, 1), leaf, x * wide, 0.42 * s, z)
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
    const packet = glow(0.6)
    root.add(line, packet)
    return { from: t.name, to, curve, line, packet, level: 0 }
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
  const grey = new Color(inks().faint)
  const white = new Color(inks().strong)
  const slate = new Color('#6d7585')
  const orange = new Color(ACCENT)
  const linked = (n: string) => edges.some((e) => (e.from === active && e.to === n) || (e.to === active && e.from === n))
  return {
    targets: nodes.flatMap((n): Object3D[] => [n.g, n.text]),
    set(name) { active = name },
    hover(id) { over = id },
    drag(dx) { turn = clamp(turn + dx * 0.006, -1.1, 1.1) },
    fit(aspect) {
      const far = Math.max(11.2, (narrow ? 18.2 : 20.5) / aspect)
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
        const p = (t * 0.26 + i * 0.23) % 1
        e.curve.getPoint(p, e.packet.position)
        e.packet.position.y = 0.12
        e.packet.material.opacity = e.level * Math.min(1, p * 6, (1 - p) * 6)
      })
    },
  }
}
const v0 = new Vector3()

const bulbTone = new Color('#ffb98f')

/* Movie App: a small cinema whose curtains open on the app. */

export const cinema: Builder<'cinema'> = (scene, camera, { image, still }, redraw) => {
  const root = new Group()
  scene.add(root)
  const trim = metal()
  const [SW, SH] = [4.4, 2.75]

  // A frame round the screen.
  const set = new Group()
  add(set, block(6, 0.22, 1, 0.06), trim, 0, -0.16, -1.4)
  add(set, block(6, 0.22, 0.5, 0.06), trim, 0, SH + 0.2, -1.55)
  for (const x of [-2.89, 2.89]) add(set, block(0.22, SH + 0.3, 0.5, 0.06), trim, x, SH / 2 + 0.02, -1.55)
  add(set, block(5.8, SH + 0.2, 0.06), clay('#12151b', 0.8), 0, SH / 2, -1.9)
  fuse(set)
  root.add(set)
  const film = new MeshBasicMaterial({ color: '#0b0c0f', toneMapped: false })
  const sheet = new PlaneGeometry(SW, SH, 24, 1)
  const bend = sheet.attributes.position
  for (let i = 0; i < bend.count; i++) bend.setZ(i, (bend.getX(i) / SW) ** 2 * 0.5) // a gentle curve
  const screen = new Mesh(sheet, film)
  screen.position.set(0, SH / 2 + 0.02, -1.85)
  root.add(screen)
  photo(image, (map) => { film.map = map; film.needsUpdate = true; redraw() })

  // Bulbs round the frame, lit in a running pattern.
  const spots: [number, number][] = []
  for (let i = 0; i <= 18; i++) spots.push([-2.88 + i * 0.32, SH + 0.2])
  for (let i = 1; i <= 8; i++) spots.push([-2.89, SH + 0.2 - i * 0.32], [2.89, SH + 0.2 - i * 0.32])
  const bulbs = new InstancedMesh(new SphereGeometry(0.055, 14, 10), new MeshBasicMaterial({ toneMapped: false }), spots.length)
  const place = new Object3D()
  spots.forEach(([x, y], i) => { place.position.set(x, y, -1.27); place.updateMatrix(); bulbs.setMatrixAt(i, place.matrix); bulbs.setColorAt(i, bulbTone) })
  root.add(bulbs)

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

  // One row of seats, seen from the back.
  const seats = new Group()
  const red = clay('#ff6a3d', 0.65)
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.92
    add(seats, block(0.76, 0.72, 0.18, 0.08), red, x, -0.2, 0.75).rotation.x = 0.12
    add(seats, block(0.7, 0.16, 0.5, 0.07), red, x, -0.42, 0.42)
  }
  fuse(seats)
  root.add(seats)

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
  return {
    targets: [root],
    tap(id) { if (id) shut = !shut },
    drag(dx) { turn = clamp(turn + dx * 0.006, -0.9, 0.9) },
    fit(aspect) { camera.position.set(0, 2.1, Math.max(10, 15 / aspect)); camera.lookAt(0, 1.18, -0.6) },
    update({ dt, time: t, pointer, progress: p }) {
      const goal = shut ? 0 : still ? 1 : clamp((p - 0.45) / 0.4, 0, 1)
      open += (goal - open) * follow(dt, still ? 99 : 2.6)
      const e = open * open * (3 - 2 * open)
      curtains.forEach((c, i) => {
        c.scale.set(1 - e * 0.8, 1, 1 + e * 0.9)
        c.rotation.y = Math.sin(t * 0.9 + i * 2) * 0.012
      })
      spots.forEach(([x, y], i) => bulbs.setColorAt(i, bulbTone.set('#ffb98f').multiplyScalar(0.35 + 0.65 * Math.max(0, Math.sin(Math.abs(x) * 2.2 + y * 2.2 - t * 3)))))
      bulbs.instanceColor!.needsUpdate = true
      film.color.setScalar(film.map ? 0.12 + e * 0.88 : 0.05)
      lamp.intensity = e * 13
      warmth.intensity = 14 - e * 8
      turn += (0 - turn) * follow(dt, 0.9)
      root.rotation.y += (-0.24 + pointer.x * 0.2 + turn - root.rotation.y) * follow(dt, 5)
      root.rotation.x += (pointer.y * 0.05 - root.rotation.x) * follow(dt, 5)
    },
  }
}
