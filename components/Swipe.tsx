'use client'

import { useState, type ReactNode, type UIEvent } from 'react'

// Shows where you are in a row of cards that is swiped on phones. On wider screens the row is a grid, so this stays hidden.
export function Swipe({ title, count, className = 'mt-10', children }: { title: string; count: number; className?: string; children: ReactNode }) {
  const [at, setAt] = useState(0)
  function read(e: UIEvent<HTMLElement>) {
    const row = e.target as HTMLElement
    const room = row.scrollWidth - row.clientWidth
    if (room > 0) setAt(Math.round((row.scrollLeft / room) * (count - 1)))
  }
  return (
    <div onScrollCapture={read}>
      <div className={`flex items-center justify-between sm:hidden ${className}`}>
        <p className="text-xl font-bold">{title}</p>
        <div aria-hidden="true" className="flex gap-1.5">
          {Array.from({ length: count }, (_, i) => <span key={i} className={`h-1.5 rounded-full transition-[width,background-color] duration-300 ${i === at ? 'w-6 bg-hot' : 'w-1.5 bg-soft/40'}`} />)}
        </div>
      </div>
      {children}
    </div>
  )
}
