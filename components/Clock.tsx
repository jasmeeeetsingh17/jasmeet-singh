'use client'

import { useEffect, useState } from 'react'

// The time in Delhi, which is 5 hours 30 minutes ahead of UTC all year. The hands appear once the page is running in the browser.
export function Clock() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    const tick = () => setNow(new Date(Date.now() + 330 * 60_000))
    tick()
    const timer = setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [])
  const [h, m, s] = now ? [now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds()] : [0, 0, 0]
  const hand = (turn: number, top: number, look: string) => <line x1="50" y1="50" x2="50" y2={top} transform={`rotate(${turn * 360} 50 50)`} className={look} />
  return (
    <>
      <svg viewBox="0 0 100 100" aria-hidden="true" className="size-24 fill-none [stroke-linecap:round] sm:size-28">
        <circle cx="50" cy="50" r="47" className="stroke-line stroke-2" />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1="50" y1="8" x2="50" y2={i % 3 ? 11 : 15} transform={`rotate(${i * 30} 50 50)`} className="stroke-soft stroke-2" />)}
        {now && <>
          {hand((h % 12) / 12 + m / 720, 27, 'stroke-ink stroke-[4]')}
          {hand(m / 60 + s / 3600, 16, 'stroke-ink stroke-[3]')}
          {hand(s / 60, 13, 'stroke-accent stroke-[1.5]')}
        </>}
        <circle cx="50" cy="50" r="3.5" className="fill-accent" />
      </svg>
      <div>
        <p className="text-lg font-bold tabular-nums sm:text-xl">{now ? `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}` : '\u00a0'}</p>
        <p className="text-[15px] text-soft">Delhi, India</p>
      </div>
    </>
  )
}
