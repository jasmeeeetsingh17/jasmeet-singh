'use client'

import { useEffect, useRef, useState } from 'react'
import { allSkills, certificates, experience, projects } from '@/lib/data'
import type { LiveData } from '@/lib/live'
import { useYear } from '@/lib/use-live'

// Counts up the first time it is seen. The page starts with the real number, so it is right even without scripts.
function Count({ to }: { to: number }) {
  const el = useRef<HTMLSpanElement>(null)
  const [part, setPart] = useState(1)
  useEffect(() => {
    if (!el.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const seen = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) { setPart(0); return }
      seen.disconnect()
      const start = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, now - start) / 1100)
        setPart(1 - (1 - t) ** 3)
        if (t < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
    })
    seen.observe(el.current)
    return () => { seen.disconnect(); cancelAnimationFrame(frame) }
  }, [])
  return <span ref={el} className="tabular-nums">{Math.round(to * part)}</span>
}

// Numbers from the site's own content, plus this year's GitHub activity.
export function Glance({ fromServer }: { fromServer: LiveData['year'] | null }) {
  const year = useYear(fromServer)
  const facts: [number, string][] = [
    [projects.length, 'projects'],
    [experience.length, 'internships'],
    [certificates.length, 'certificates'],
    [allSkills.length, 'skills'],
  ]
  if (year) facts.unshift([year.total, 'GitHub contributions in the last year'])
  return (
    <section aria-label="At a glance" className="wrap pt-10 lg:pt-16">
      <ul className={`grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line ${year ? 'lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]' : 'lg:grid-cols-4'}`}>
        {facts.map(([n, label], i) => (
          <li key={label} className={`bg-page p-5 sm:p-8 ${year && i === 0 ? 'max-lg:col-span-2' : ''}`}>
            <span className="block text-4xl leading-none font-extrabold [font-stretch:125%] sm:text-5xl"><Count to={n} /></span>
            <span className="mt-2 block text-soft">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
