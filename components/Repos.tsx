'use client'

import { useEffect, useState } from 'react'
import { me } from '@/lib/data'
import { ago, type LiveData } from '@/lib/live'
import { useLive } from '@/lib/use-live'
import { Ext } from './ui'

// Worked out in the browser, because the page may have been made some minutes ago.
function Ago({ iso }: { iso: string }) {
  const [text, setText] = useState('')
  useEffect(() => setText(ago(iso)), [iso])
  return <span className="shrink-0 text-soft">{text}</span>
}

function Down() {
  return <p className="mt-4 text-soft">GitHub isn’t answering right now. <Ext href={me.github} className="font-semibold text-ink underline underline-offset-4">See my profile</Ext></p>
}

function Waiting() {
  return <p className="mt-4 text-soft">Loading…</p>
}

// Each language's share of the bar, strongest first.
const shades = ['bg-accent', 'bg-accent/70', 'bg-accent/45', 'bg-soft/60', 'bg-soft/30']
const panel = 'rounded-[1.75rem] border border-line bg-panel p-6 sm:rounded-[2.5rem] sm:p-10'

export function Repos({ fromServer }: { fromServer: LiveData['repos'] | null }) {
  const repos = useLive('repos', fromServer)
  return (
    <div className="mt-4 grid grid-cols-1 gap-4 sm:mt-5 sm:gap-5 lg:grid-cols-2">
      <div className={panel}>
        <h3 className="text-2xl">Latest pushes</h3>
        {repos === undefined && <Waiting />}
        {repos === null && <Down />}
        {repos && (
          <ul className="mt-3 divide-y divide-line">
            {repos.latest.map((r) => (
              <li key={r.name}>
                <Ext href={r.url} className="group flex min-h-14 items-center justify-between gap-4">
                  <span className="font-semibold break-all group-hover:text-hot">{r.name}</span>
                  <Ago iso={r.pushed} />
                </Ext>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className={panel}>
        <h3 className="text-2xl">Main languages</h3>
        {repos === undefined && <Waiting />}
        {repos === null && <Down />}
        {repos && (
          <>
            <div aria-hidden="true" className="mt-6 flex h-5 gap-1">
              {repos.languages.map(([name, n], i) => <span key={name} className={`rounded-md ${shades[i]}`} style={{ flex: n }} />)}
            </div>
            <ul className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {repos.languages.map(([name, n], i) => (
                <li key={name} className="flex items-center gap-3"><span aria-hidden="true" className={`size-3 shrink-0 rounded-full ${shades[i]}`} /><span className="grow font-semibold">{name}</span><span className="text-soft">{n} {n === 1 ? 'repo' : 'repos'}</span></li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
