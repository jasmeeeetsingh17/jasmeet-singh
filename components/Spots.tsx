'use client'

import type { PointerEvent, ReactNode } from 'react'

// A group of `spot` cards. Every card follows the pointer, so the light runs across the edges of its neighbours too.
export function Spots({ as: Tag = 'div', className, children }: { as?: 'div' | 'ul' | 'dl'; className?: string; children: ReactNode }) {
  function move(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== 'mouse') return
    for (const card of e.currentTarget.children as HTMLCollectionOf<HTMLElement>) {
      const r = card.getBoundingClientRect()
      card.style.setProperty('--x', `${e.clientX - r.left}px`)
      card.style.setProperty('--y', `${e.clientY - r.top}px`)
    }
  }
  return <Tag onPointerMove={move} className={`spots ${className ?? ''}`}>{children}</Tag>
}
