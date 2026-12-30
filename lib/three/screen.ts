// A project's 3D model: the real app on a floating panel, with two plain plates behind it.
import { Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry, SRGBColorSpace, TextureLoader } from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { ACCENT, isLight } from './look'
import type { Builder } from './scenes'

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const follow = (dt: number, speed: number) => 1 - Math.exp(-dt * speed)

const [W, H] = [4, 2.5]

export const screen: Builder<'screen'> = (scene, camera, { image, still }, redraw) => {
  const root = new Group()
  root.userData.id = 'screen'
  scene.add(root)

  const shape = new RoundedBoxGeometry(W + 0.14, H + 0.14, 0.1, 4, 0.05)
  const plates = ['#15181e', ACCENT, isLight() ? '#c9ced8' : '#3b4250'].map((color, i) => {
    const plate = new Mesh(shape, new MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: i === 1 ? 0.35 : 0, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.2 }))
    root.add(plate)
    return plate
  })

  const shown = new MeshBasicMaterial({ color: '#15181e', toneMapped: false })
  const map = new TextureLoader().load(image, () => { shown.map = map; shown.color.set('#ffffff'); shown.needsUpdate = true; redraw() })
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 8
  const sheet = new Mesh(new PlaneGeometry(W, H), shown)
  sheet.position.z = 0.056
  plates[0].add(sheet)

  let open = false
  let gap = 0.3
  let turn = 0
  return {
    targets: [root],
    // A tap spreads the plates apart, and another closes them.
    tap(id) { if (id) open = !open },
    drag(dx) { turn = clamp(turn + dx * 0.002, -0.2, 0.2) },
    fit(aspect) {
      camera.position.set(0, 0, Math.max(6.7, 5.9 / (0.4987 * aspect)))
      camera.lookAt(0, 0, 0)
    },
    update({ dt, time, pointer }) {
      const now = still ? 1 : follow(dt, 5)
      gap += ((open ? 0.75 : 0.3) - gap) * now
      plates.forEach((p, i) => p.position.set(i * gap * 0.42, i * gap * 0.3, (0.6 - i) * gap))
      turn += (0 - turn) * follow(dt, 3)
      root.rotation.y += (-0.3 + pointer.x * 0.07 + turn - root.rotation.y) * now
      root.rotation.x += (0.08 + pointer.y * 0.04 - root.rotation.x) * now
      root.position.set(-0.12, -0.08 + (still ? 0 : Math.sin(time * 0.9) * 0.03), 0)
    },
  }
}
