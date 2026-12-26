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

export function Repos({ fromServer }: { fromServer: LiveData['repos'] | null }) {
  const repos = useLive('repos', fromServer)
  const most = repos?.languages[0]?.[1] ?? 1
  return (
    <div className="mt-10 grid grid-cols-1 gap-10 sm:mt-12 sm:gap-12 md:grid-cols-2">
      <div>
        <h3 className="text-2xl">Latest pushes</h3>
        {repos === undefined && <Waiting />}
        {repos === null && <Down />}
        {repos && (
          <ul className="mt-4 border-t border-line">
            {repos.latest.map((r) => (
              <li key={r.name} className="flex items-center justify-between gap-x-3 border-b border-line py-2 text-[15px] sm:text-base">
                <Ext href={r.url} className="flex min-h-11 items-center font-semibold break-all underline underline-offset-4 hover:text-hot">{r.name}</Ext>
                <Ago iso={r.pushed} />
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <h3 className="text-2xl">Main languages</h3>
        {repos === undefined && <Waiting />}
        {repos === null && <Down />}
        {repos && (
          <ul className="mt-5 space-y-4">
            {repos.languages.map(([name, n]) => (
              <li key={name}>
                <p className="flex justify-between gap-4"><span className="font-semibold">{name}</span><span className="text-soft">{n} {n === 1 ? 'repo' : 'repos'}</span></p>
                <div className="mt-1.5 h-2.5 rounded-full bg-panel"><div className="h-full rounded-full bg-hot" style={{ width: `${(n / most) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
