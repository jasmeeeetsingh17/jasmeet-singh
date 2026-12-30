// Small helpers shared by the 3D scenes.
import {
  AdditiveBlending, CanvasTexture, NormalBlending, type Group, InstancedMesh, type Material, Mesh, Sprite, SpriteMaterial, SRGBColorSpace,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { ACCENT, inks, isLight } from './look'

export function glow(size: number, color = ACCENT) {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.25, 'rgba(255,255,255,.45)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  const s = new Sprite(new SpriteMaterial({ map: new CanvasTexture(c), color, blending: isLight() ? NormalBlending : AdditiveBlending, depthWrite: false, transparent: true }))
  s.scale.setScalar(size)
  return s
}

// Text on a transparent card. It is drawn in white, and the material colour tints it.
export function word(text: string, height: number) {
  const c = document.createElement('canvas')
  // Drawn by the processor, because some graphics cards leave gaps in small letters.
  const g = c.getContext('2d', { willReadFrequently: true })!
  const font = '600 64px "Archivo Variable", system-ui, sans-serif'
  g.font = font
  c.width = Math.ceil(g.measureText(text).width) + 24
  c.height = 88
  g.font = font
  g.fillStyle = '#fff'
  g.textBaseline = 'middle'
  g.fillText(text, 12, 46)
  const map = new CanvasTexture(c)
  map.colorSpace = SRGBColorSpace
  const s = new Sprite(new SpriteMaterial({ map, color: inks().strong, transparent: true, depthWrite: false, toneMapped: false }))
  s.userData.size = [(c.width / c.height) * height, height]
  s.scale.set((c.width / c.height) * height, height, 1)
  return s
}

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
