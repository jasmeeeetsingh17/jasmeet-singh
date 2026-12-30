'use client'

import { useState } from 'react'
import { certificates } from '@/lib/data'
import { Scene3D } from './Scene3D'
import { Tags } from './ui'

export function Certificates() {
  const [active, setActive] = useState(certificates[0].id)
  const [back, setBack] = useState(false)
  // Picking another certificate brings it forward; picking the one in front turns it over.
  const pick = (id: string) => {
    setBack(id === active && !back)
    setActive(id)
  }
  return (
    <div id="certifications" className="mt-14 sm:mt-20">
      <h3 className="slide text-2xl sm:text-3xl">Certifications</h3>
      <div className="glass rise mt-6 grid grid-cols-1 items-center rounded-3xl lg:grid-cols-[minmax(0,7fr)_minmax(0,6fr)]">
        <div className="relative not-has-[canvas]:hidden">
          <Scene3D kind="certificates" value={`${active}|${back ? 'back' : 'front'}`} options={{ items: certificates }} onPick={pick} className="h-64 sm:h-96" />
          <button type="button" onClick={() => setBack(!back)} className="group mx-auto flex min-h-11 items-center gap-2 px-4 font-semibold transition-colors hover:text-hot lg:mb-6">
            <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-5 fill-none stroke-current stroke-2 transition-[rotate] duration-500 [stroke-linecap:round] [stroke-linejoin:round] ${back ? 'rotate-180' : ''}`}><path d="M4 11a8 8 0 0 1 14-4.5L20 8M20 3.5V8h-4.5M20 13a8 8 0 0 1-14 4.5L4 16M4 20.5V16h4.5" /></svg>
            {back ? 'Show the front' : 'Turn it over'}
          </button>
        </div>
        <ul className="grid gap-3 p-4 sm:gap-4 sm:p-8 lg:pl-2">
          {certificates.map((c) => {
            const on = c.id === active
            return (
              <li key={c.id}>
                <button type="button" aria-pressed={on} onClick={() => { if (!on) pick(c.id) }} className={`group flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-[background-color,border-color,translate] duration-300 active:scale-98 sm:p-5 ${on ? 'border-hot bg-ink/6' : 'border-(--edge) hover:-translate-y-0.5 hover:border-soft/60'}`}>
                  <span aria-hidden="true" className={`grid size-12 shrink-0 place-items-center rounded-xl font-bold transition-colors duration-300 ${on ? 'bg-accent text-coal' : 'bg-ink/8 text-soft group-hover:text-ink'}`}>{c.mark}</span>
                  <span>
                    <span className="block text-lg leading-snug font-bold sm:text-xl">{c.name}</span>
                    <span className="mt-1 block text-soft">{c.issuer}</span>
                  </span>
                </button>
              </li>
            )
          })}
          <li className="px-1 pt-1">
            <p className="font-semibold">What it covers</p>
            <Tags key={active} list={certificates.find((c) => c.id === active)!.skills} className="fresh mt-2.5" />
          </li>
        </ul>
      </div>
    </div>
  )
}
