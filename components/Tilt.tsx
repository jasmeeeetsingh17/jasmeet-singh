'use client'

import type { PointerEvent, ReactNode } from 'react'

// Leans a card toward the pointer. Its children sit at different depths.
export function Tilt({ className = '', children }: { className?: string; children: ReactNode }) {
  function move(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    const card = (e.currentTarget.firstElementChild as HTMLElement).style
    card.setProperty('--ry', `${(x - 0.5) * 14}deg`)
    card.setProperty('--rx', `${(0.5 - y) * 12}deg`)
    card.setProperty('--x', `${x * 100}%`)
    card.setProperty('--y', `${y * 100}%`)
  }
  return <div className="tilt h-full" onPointerMove={move}><div className={`tilt-card h-full ${className}`}>{children}</div></div>
}
