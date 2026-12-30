'use client'

import { useState } from 'react'
import { certificates } from '@/lib/data'
import { Scene3D } from './Scene3D'

export function Certificates() {
  const [active, setActive] = useState(certificates[0].id)
  return (
    <div id="certifications" className="mt-16 sm:mt-24">
      <h3 className="text-3xl sm:text-4xl">Certifications</h3>
      <div className="mt-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
        <Scene3D kind="certificates" value={active} options={{ items: certificates }} onPick={setActive} className="h-72 sm:h-[26rem]" />
        <div>
          <ul className="border-t border-line">
            {certificates.map((c) => (
              <li key={c.id}>
                <button type="button" aria-pressed={c.id === active} onClick={() => setActive(c.id)} className="group flex w-full items-center gap-4 border-b border-line py-5 text-left">
                  <span aria-hidden="true" className={`h-12 w-1 shrink-0 rounded-full transition-colors ${c.id === active ? 'bg-accent' : 'bg-line group-hover:bg-soft'}`} />
                  <span>
                    <span className={`block text-xl leading-snug font-bold transition-colors ${c.id === active ? '' : 'text-soft group-hover:text-ink'}`}>{c.name}</span>
                    <span className="mt-1 block text-soft">{c.issuer}. Skills: {c.skills.join(', ')}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-soft">Drag a certificate to turn it, or <span className="touch:hidden">click</span><span className="hidden touch:inline">tap</span> it to flip it.</p>
        </div>
      </div>
    </div>
  )
}
