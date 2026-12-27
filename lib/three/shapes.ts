// The initials the hero's blocks build, drawn by hand on a grid.
import { ACCENT } from './look'

export type Block = { x: number; y: number; z: number; color: string; glow: number }

export const CELL = 0.14
const DEPTH = 5

// A line through the points, with rounded corners.
function line(c: CanvasRenderingContext2D, points: [number, number][]) {
  c.beginPath()
  c.moveTo(...points[0])
  points.slice(1, -1).forEach((p, i) => c.arcTo(...p, ...points[i + 2], 5))
  c.lineTo(...points[points.length - 1])
  c.stroke()
}

export function initials(): Block[] {
  const [w, h, fine] = [39, 24, 4]
  const canvas = document.createElement('canvas')
  canvas.width = w * fine
  canvas.height = h * fine
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  c.scale(fine, fine)
  c.lineWidth = 6
  line(c, [[13, 0], [13, 21], [3, 21], [3, 15]])
  line(c, [[36, 7.5], [36, 3], [23, 3], [23, 12], [36, 12], [36, 21], [23, 21], [23, 16.5]])
  const { data } = c.getImageData(0, 0, w * fine, h * fine)
  const has = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && data[((y * fine + 2) * w * fine + x * fine + 2) * 4 + 3] > 127

  const blocks: Block[] = []
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      if (!has(x, y)) continue
      const inside = has(x + 1, y) && has(x - 1, y) && has(x, y + 1) && has(x, y - 1)
      for (let z = 0; z < DEPTH; z++) {
        const back = z === DEPTH - 1
        if (inside && z > 0 && !back) continue // nobody can see it
        // Pale in front, dark at the sides and lit from behind.
        blocks.push({
          x: (x - (w - 1) / 2) * CELL, y: ((h - 1) / 2 - y) * CELL, z: ((DEPTH - 1) / 2 - z) * CELL,
          color: z === 0 ? '#eceef2' : back ? ACCENT : '#262b35', glow: back ? 1.1 : 0,
        })
      }
    }
  }
  return blocks
}
