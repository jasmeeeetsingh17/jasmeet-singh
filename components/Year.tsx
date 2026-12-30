'use client'

import { useState } from 'react'
import { longDate, type Day, type LiveData } from '@/lib/live'
import { useYear } from '@/lib/use-live'
import { Scene3D } from './Scene3D'

const count = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`

function facts(days: Day[]) {
  let run = 0
  let streak = 0
  let best = days[0]
  days.forEach((d) => {
    run = d.count ? run + 1 : 0
    streak = Math.max(streak, run)
    if (d.count > best.count) best = d
  })
  return [
    ['Active days', count(days.filter((d) => d.count).length, 'day')],
    ['Longest streak', count(streak, 'day')],
    ['Busiest day', count(best.count, 'contribution'), longDate(best.date)],
  ]
}

// A year of GitHub activity as a 3D city, with what stands out beside it.
export function Year({ fromServer }: { fromServer: LiveData['year'] | null }) {
  const year = useYear(fromServer)
  const [day, setDay] = useState<number | null>(null)
  if (year === null || (year && !year.days.length)) return null
  const d = year && day !== null ? year.days[day] : null
  return (
    <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-12 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_19rem]">
      <div className="overflow-hidden rounded-[1.75rem] border border-line bg-panel sm:rounded-[2.5rem]">
        <p className="flex flex-wrap items-end gap-x-4 gap-y-1 px-6 pt-6 text-lg sm:px-10 sm:pt-9">
          <span className="text-6xl leading-none font-extrabold [font-stretch:125%] sm:text-8xl">{year ? year.total : '…'}</span>
          <span className="max-w-48 leading-snug">contributions in the last year</span>
        </p>
        <div className="h-56 sm:h-88">{year && <Scene3D key={`${year.days.at(-1)?.date} ${year.total}`} kind="city" options={{ days: year.days }} onHover={setDay} className="h-full" />}</div>
        <p className="min-h-14 px-6 pb-6 text-soft sm:px-10">
          {d ? <><span className="font-semibold text-ink">{longDate(d.date)}:</span> {d.count === 0 ? 'no contributions' : count(d.count, 'contribution')}</> : <><span className="md:hidden">These are the latest months. </span>Each block is one day. <span className="touch:hidden">Point at one</span><span className="hidden touch:inline">Tap one</span> to see the date.</>}
        </p>
      </div>
      {year && (
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-1">
          {facts(year.days).map(([label, value, note]) => (
            <div key={label} className="flex flex-col justify-center rounded-[1.75rem] border border-line bg-panel p-5 last:max-sm:col-span-2 sm:p-7">
              <dt className="text-soft">{label}</dt>
              <dd className="mt-1 text-2xl font-extrabold sm:text-3xl">{value}{note && <span className="mt-1 block text-base font-normal text-soft">{note}</span>}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}
