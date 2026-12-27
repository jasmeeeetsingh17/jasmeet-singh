// The shapes the hero's blocks can build. Each is a list of blocks on a grid, drawn by hand.
import { ACCENT } from './look'

export type Block = { x: number; y: number; z: number; color: string; glow: number; blink: number }
export type Shape = { blocks: Block[]; tilt: number; turn: number }

export const CELL = 0.14
const PALE = '#eceef2'
const STEEL = '#6d7584'
const DARK = '#262b35'
const WHITE = '#f3f4f6'

type Look = Partial<Pick<Block, 'color' | 'glow' | 'blink'>>
type Grid = Map<string, Block>

// `x` and `y` count from the top left, `z` from the front.
function put(grid: Grid, x: number, y: number, z: number, { color = STEEL, glow = 0, blink = 0 }: Look) {
  grid.set(`${x},${y},${z}`, { x, y: -y, z: -z, color, glow, blink })
}

// Drops blocks nobody can see, then centres the rest and turns grid steps into distances.
function finish(grid: Grid, tilt: number, turn: number): Shape {
  const all = [...grid.values()].filter((b) => {
    const has = (dx: number, dy: number, dz: number) => grid.has(`${b.x + dx},${-b.y + dy},${-b.z + dz}`)
    return !(has(1, 0, 0) && has(-1, 0, 0) && has(0, 1, 0) && has(0, -1, 0) && has(0, 0, 1) && has(0, 0, -1))
  })
  const middle = (k: 'x' | 'y' | 'z') => {
    const v = all.map((b) => b[k])
    return (Math.min(...v) + Math.max(...v)) / 2
  }
  const [mx, my, mz] = [middle('x'), middle('y'), middle('z')]
  return { tilt, turn, blocks: all.map((b) => ({ ...b, x: (b.x - mx) * CELL, y: (b.y - my) * CELL, z: (b.z - mz) * CELL })) }
}

// Draws a line picture and returns the grid cells it covers.
function cells(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void): [number, number][] {
  const fine = 4
  const canvas = document.createElement('canvas')
  canvas.width = w * fine
  canvas.height = h * fine
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  c.scale(fine, fine)
  paint(c)
  const { data } = c.getImageData(0, 0, w * fine, h * fine)
  const found: [number, number][] = []
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) if (data[((y * fine + 2) * w * fine + x * fine + 2) * 4 + 3] > 127) found.push([x, y])
  }
  return found
}

// A line through the points, with rounded corners.
function line(c: CanvasRenderingContext2D, width: number, radius: number, points: [number, number][]) {
  c.lineWidth = width
  c.beginPath()
  c.moveTo(...points[0])
  points.slice(1, -1).forEach((p, i) => c.arcTo(...p, ...points[i + 2], radius))
  c.lineTo(...points[points.length - 1])
  c.stroke()
}

// Pale in front, dark at the sides and lit from behind.
function solid(grid: Grid, flat: [number, number][], depth: number, front: Look = { color: PALE }) {
  for (const [x, y] of flat) {
    for (let z = 0; z < depth; z++) put(grid, x, y, z, z === 0 ? front : z === depth - 1 ? { color: ACCENT, glow: 1 } : { color: DARK })
  }
}

function initials(): Shape {
  const grid: Grid = new Map()
  solid(grid, cells(39, 24, (c) => {
    line(c, 6, 5, [[13, 0], [13, 21], [3, 21], [3, 15]])
    line(c, 6, 5, [[36, 7.5], [36, 3], [23, 3], [23, 12], [36, 12], [36, 21], [23, 21], [23, 16.5]])
  }), 5)
  return finish(grid, 0.12, -0.42)
}

function browser(): Shape {
  const grid: Grid = new Map()
  const fill = (x: number, y: number, w: number, h: number, z: number, look: Look) => {
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) put(grid, x + i, y + j, z, look)
  }
  fill(0, 0, 40, 27, 1, { color: DARK })
  fill(0, 0, 40, 27, 2, { color: ACCENT, glow: 0.8 })
  fill(0, 0, 40, 3, 0, { color: STEEL })
  ;[WHITE, WHITE, ACCENT].forEach((color, i) => put(grid, 2 + i * 2, 1, -1, { color, glow: color === ACCENT ? 1.4 : 0.2 }))
  fill(12, 1, 22, 1, -1, { color: DARK })
  // A headline, a line of text, a button and three cards.
  fill(3, 5, 17, 2, 0, { color: WHITE, glow: 0.15 })
  fill(3, 8, 12, 1, 0, { color: STEEL })
  fill(3, 10, 7, 2, 0, { color: ACCENT, glow: 1 })
  fill(24, 5, 13, 7, 0, { color: PALE })
  fill(26, 9, 3, 3, -1, { color: ACCENT, glow: 1, blink: 1 })
  fill(30, 7, 3, 5, -1, { color: ACCENT, glow: 1, blink: 2 })
  fill(34, 6, 2, 6, -1, { color: ACCENT, glow: 1, blink: 3 })
  for (let k = 0; k < 3; k++) {
    fill(3 + k * 12, 14, 10, 10, 0, { color: STEEL })
    fill(4 + k * 12, 15, 8, 4, -1, { color: k === 1 ? ACCENT : PALE, glow: k === 1 ? 0.9 : 0 })
    fill(4 + k * 12, 21, 6, 1, -1, { color: WHITE })
  }
  // The classic pixel cursor, floating in front.
  const arrow = ['X', 'XX', 'XXX', 'XXXX', 'XXXXX', 'XXXXXX', 'XXXXXXX', 'XXXXX', 'XX XX', 'X  XX', '    XX', '    XX']
  arrow.forEach((row, y) => [...row].forEach((s, x) => { if (s === 'X') put(grid, 27 + x, 17 + y, -8, { color: WHITE, glow: 0.5 }) }))
  return finish(grid, 0.16, -0.5)
}

function brackets(): Shape {
  const grid: Grid = new Map()
  const left: [number, number][] = [[12, 2], [6.5, 2], [6.5, 12.5], [1, 12.5]]
  const half = cells(40, 25, (c) => {
    line(c, 4, 4, left)
    line(c, 4, 4, left.map(([x, y]) => [x, 25 - y]))
  })
  solid(grid, [...half, ...half.map(([x, y]): [number, number] => [39 - x, y])], 5)
  // Three dots between them: a request on its way.
  ;[14, 20, 26].forEach((cx, i) => {
    for (let x = -2; x <= 1; x++) for (let y = -2; y <= 1; y++) for (let z = 0; z < 4; z++) {
      if (Math.hypot(x + 0.5, y + 0.5, z - 1.5) < 2.3) put(grid, cx + x, 12 + y, z, { color: ACCENT, glow: 1.2, blink: i + 1 })
    }
  })
  return finish(grid, 0.12, -0.42)
}

function database(): Shape {
  const grid: Grid = new Map()
  const R = 11
  for (let k = 0; k < 3; k++) {
    for (let y = 0; y < 8; y++) {
      const gap = y > 5
      const r = gap ? R - 1.5 : R
      if (gap && k === 2) continue
      for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) {
        const d = Math.hypot(x, z)
        if (d > r) continue
        const edge = d > r - 1.2
        const light = !gap && y === 3 && edge && z < 0 && (x + 20) % 3 === 0
        const ring = k === 0 && y === 0 && Math.abs(d - 6.5) < 0.6
        put(grid, x, k * 8 + y, z, gap || ring ? { color: ACCENT, glow: 1 } : light ? { color: ACCENT, glow: 1.5, blink: 1 + ((x + 11 + k * 5) % 7) } : { color: y === 0 ? PALE : edge && y < 5 ? STEEL : DARK })
      }
    }
  }
  return finish(grid, 0.5, -0.4)
}

// The resting shape comes first, then one for each layer in the hero's text.
export const shapes = () => [initials(), browser(), brackets(), database()]
