'use client'

import { useEffect, useRef, useState } from 'react'
import { tables } from '@/lib/data'
import { Scene3D } from './Scene3D'

// CampusFlow's tables, as a 3D drawing and a list that stay in step.
export function Schema() {
  const [active, setActive] = useState('classes')
  const row = useRef<HTMLDivElement>(null)
  // On phones the list is a sideways strip, so bring the chosen table to its middle.
  useEffect(() => {
    const strip = row.current
    const chosen = strip?.querySelector('[aria-pressed=true]')
    if (!strip || !chosen) return
    const a = strip.getBoundingClientRect()
    const b = chosen.getBoundingClientRect()
    strip.scrollBy({ left: b.left + b.width / 2 - a.left - a.width / 2 })
  }, [active])
  const t = tables.find((x) => x.name === active)!
  const usedBy = tables.filter((x) => x.links.includes(active)).map((x) => x.name)
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-page lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,6fr)]">
      <Scene3D kind="campus" value={active} options={{ tables }} onPick={setActive} className="h-64 border-b border-line sm:h-96 lg:h-full lg:border-r lg:border-b-0" />
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div ref={row} role="group" aria-label="Database tables" className="flex gap-2 overflow-x-auto p-4 sm:flex-col sm:p-6">
          {tables.map(({ name }) => {
            const related = t.links.includes(name) || usedBy.includes(name)
            return (
              <button key={name} type="button" aria-pressed={name === active} onClick={() => setActive(name)}
                className={`flex min-h-11 shrink-0 items-center justify-between gap-3 rounded-md border px-4 text-left text-[15px] transition-colors ${name === active ? 'border-accent bg-accent text-coal' : related ? 'border-hot hover:bg-panel' : 'border-line hover:bg-panel'}`}>
                {name}
                {related && <span className="text-[13px]">linked</span>}
              </button>
            )
          })}
        </div>
        <div className="border-t border-line bg-panel p-5 sm:min-h-[26rem] sm:border-t-0 sm:border-l sm:p-6" aria-live="polite">
          <h3 className="text-xl">{t.name}</h3>
          <p className="mt-2 text-soft">{t.note}</p>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {t.columns.map((c) => (
              <li key={c} className="flex justify-between py-1.5 text-[15px]">
                <span>{c}</span>
                <span className="text-soft">{c === 'id' ? 'primary key' : c.endsWith('_id') ? 'foreign key' : ''}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
