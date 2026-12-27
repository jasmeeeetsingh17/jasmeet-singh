'use client'

import { useEffect, useState } from 'react'
import { longDate, type LiveData } from '@/lib/live'
import { useLive } from '@/lib/use-live'
import { Scene3D } from './Scene3D'

// A year of GitHub activity as a 3D city.
export function Year({ fromServer }: { fromServer: LiveData['year'] | null }) {
  const first = useLive('year', fromServer)
  const [fresh, setFresh] = useState<LiveData['year'] | null>(null)
  // The page itself can be a little old, so ask for today's numbers once it is open.
  useEffect(() => {
    const stop = new AbortController()
    fetch('/api/contributions', { signal: stop.signal }).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d) setFresh(d) }).catch(() => {})
    return () => stop.abort()
  }, [])
  const year = fresh ?? first
  const [day, setDay] = useState<number | null>(null)
  if (year === null || (year && !year.days.length)) return null
  const d = year && day !== null ? year.days[day] : null
  return (
    <div className="mt-8 overflow-hidden rounded-3xl bg-panel">
      <p className="px-6 pt-6 text-xl sm:px-10 sm:pt-10">
        <span className="block text-6xl font-extrabold [font-stretch:125%] sm:text-8xl">{year ? year.total : '…'}</span>
        contributions on GitHub in the last year
      </p>
      <div className="h-60 sm:h-96">{year && <Scene3D key={`${year.days.at(-1)?.date} ${year.total}`} kind="city" options={{ days: year.days }} onHover={setDay} className="h-full" />}</div>
      <p className="min-h-14 px-6 pb-6 text-soft sm:px-10">
        {d ? <><span className="font-semibold text-ink">{longDate(d.date)}:</span> {d.count === 0 ? 'no contributions' : `${d.count} ${d.count === 1 ? 'contribution' : 'contributions'}`}</> : <><span className="md:hidden">These are the latest months. </span>Each block is one day. <span className="touch:hidden">Point at one</span><span className="hidden touch:inline">Tap one</span> to see the date.</>}
      </p>
    </div>
  )
}
