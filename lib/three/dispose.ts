import type { BufferGeometry, Material, Object3D, Texture } from 'three'

type Drawn = Object3D & { geometry?: BufferGeometry; material?: Material & { map?: Texture | null } }

// Frees the GPU memory held by everything under `root`.
export function disposeAll(root: Object3D) {
  root.traverse((o) => {
    const { geometry, material } = o as Drawn
    geometry?.dispose()
    material?.map?.dispose()
    material?.dispose()
  })
}
