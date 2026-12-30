// The shared look of every 3D scene: studio lighting, metals and shadows.
import {
  BoxGeometry, Color, DirectionalLight, type Material, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  type Object3D, type PerspectiveCamera, PMREMGenerator, Scene, type Texture, type WebGLRenderer,
} from 'three'

export const ACCENT = '#ff5b2e'

// The page's mode. Scenes are made again when it changes, so they only read it once.
export const isLight = () => document.documentElement.dataset.theme === 'light'
// Words and lines drawn straight onto the page.
export const inks = () => (isLight() ? { strong: '#14161a', faint: '#5d6472' } : { strong: '#ffffff', faint: '#b4bac5' })

// A dark photo studio: one big soft light above, an orange strip on one side and a cool strip on the other.
// Metals reflect it, which is what gives them their edges.
export function studio(renderer: WebGLRenderer): Texture {
  const room = new Scene()
  room.background = new Color('#0d0f13')
  const box = new BoxGeometry()
  const panel = (color: string, power: number, size: [number, number, number], at: [number, number, number]) => {
    const m = new Mesh(box, new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }))
    m.scale.set(...size)
    m.position.set(...at)
    room.add(m)
  }
  panel('#ffffff', 7, [7, 0.2, 5], [1, 7, 1])
  panel('#ffffff', 5, [0.2, 5, 1.6], [7, 1.5, 4])
  panel('#c9d8ff', 4, [3, 2.4, 0.2], [-3, 3, 8])
  panel(ACCENT, 9, [0.2, 4, 5], [-8, 0.5, -2])
  panel(ACCENT, 4, [8, 0.2, 4], [0, -6, -2])
  const pmrem = new PMREMGenerator(renderer)
  const texture = pmrem.fromScene(room, 0.03).texture
  pmrem.dispose()
  box.dispose()
  room.traverse((o) => { if (o instanceof Mesh) (o.material as Material).dispose() })
  return texture
}

export const metal = () => new MeshPhysicalMaterial({ color: '#4a505c', metalness: 0.85, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.2 })
export const dark = () => new MeshPhysicalMaterial({ color: '#1f2229', metalness: 0.45, roughness: 0.42, clearcoat: 0.8, clearcoatRoughness: 0.25 })
export const light = () => new MeshPhysicalMaterial({ color: '#a9afba', metalness: 0.95, roughness: 0.22 })
export const hot = (power = 1.4) => new MeshStandardMaterial({ color: ACCENT, emissive: ACCENT, emissiveIntensity: power, roughness: 0.5 })

// The main light. `reach` is how far from the centre shadows are drawn.
export function keyLight(power: number, reach: number, detail: number) {
  const key = new DirectionalLight('#fff4ec', power)
  key.position.set(4, 9, 6)
  key.castShadow = true
  key.shadow.mapSize.setScalar(detail)
  key.shadow.radius = 5
  key.shadow.normalBias = 0.03
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 30 })
  return key
}

// Lets every solid object cast and catch shadows. Screens and glows are left out.
export function castShadows(root: Object3D) {
  root.traverse((o) => {
    if (o instanceof Mesh && !(o.material instanceof MeshBasicMaterial)) { o.castShadow = true; o.receiveShadow = true }
  })
}

// Gets a scene's materials ready in the background, because doing it during the first frame would freeze the page.
// Some graphics drivers never report that they are done, so it stops waiting after a moment and lets the scene draw.
export function prepare(renderer: WebGLRenderer, scene: Scene, camera: PerspectiveCamera): Promise<unknown> {
  const ready = renderer.compileAsync(scene, camera).catch(() => {})
  renderer.getContext().flush()
  return Promise.race([ready, new Promise((done) => setTimeout(done, 1200))])
}
