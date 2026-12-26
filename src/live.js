// Live data from free public APIs. None of them needs a key.
import { useEffect, useState } from 'react'

const user = 'jasmeeeetsingh17'

export const sources = {
  // One entry per day for the last year, taken from the public GitHub contribution graph.
  year: {
    url: `https://github-contributions-api.jogruber.de/v4/${user}?y=last`,
    minutes: 60,
    read: (d) => ({ total: d.total.lastYear, days: d.contributions.map(({ date, count, level }) => ({ date, count, level })) }),
  },
  repos: {
    url: `https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`,
    minutes: 15,
    read: (list) => {
      const own = list.filter((r) => !r.fork && r.name !== user)
      const tally = {}
      own.forEach((r) => { if (r.language) tally[r.language] = (tally[r.language] ?? 0) + 1 })
      return {
        latest: own.slice(0, 4).map((r) => ({ name: r.name, url: r.html_url, pushed: r.pushed_at, language: r.language })),
        languages: Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 5),
      }
    },
  },
  weather: {
    url: 'https://api.open-meteo.com/v1/forecast?latitude=28.61&longitude=77.21&current=temperature_2m,weather_code&timezone=Asia%2FKolkata',
    minutes: 15,
    read: (d) => ({ degrees: Math.round(d.current.temperature_2m), sky: sky(d.current.weather_code) }),
  },
}

// WMO weather codes, grouped.
function sky(code) {
  if (code === 0) return 'Clear'
  if (code <= 2) return 'Partly cloudy'
  if (code === 3) return 'Cloudy'
  if (code <= 48) return 'Foggy'
  if (code <= 57) return 'Drizzle'
  if (code <= 67) return 'Rain'
  if (code <= 77) return 'Snow'
  if (code <= 82) return 'Showers'
  if (code <= 86) return 'Snow'
  return 'Thunderstorm'
}

function saved(name) {
  try {
    const hit = JSON.parse(sessionStorage.getItem(`live:${name}`))
    return hit && Date.now() - hit.at < sources[name].minutes * 60000 ? hit.data : null
  } catch { return null }
}

// Returns undefined while loading, null if the service can't be reached, otherwise the data.
// Answers are kept for a few minutes so reloading doesn't use up the APIs' free limits.
export function useLive(name) {
  const [data, setData] = useState(() => saved(name) ?? undefined)
  useEffect(() => {
    if (saved(name)) return
    const stop = new AbortController()
    const timer = setTimeout(() => stop.abort('timeout'), 10000)
    let gone = false
    fetch(sources[name].url, { signal: stop.signal })
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json() })
      .then((json) => {
        const fresh = sources[name].read(json)
        try { sessionStorage.setItem(`live:${name}`, JSON.stringify({ at: Date.now(), data: fresh })) } catch { /* storage is optional */ }
        if (!gone) setData(fresh)
      })
      .catch(() => { if (!gone) setData(null) })
      .finally(() => clearTimeout(timer))
    return () => { gone = true; clearTimeout(timer); stop.abort() }
  }, [name])
  return data
}

const clock = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true })
export function useDelhiTime() {
  const [now, setNow] = useState(() => clock.format(new Date()))
  useEffect(() => {
    const t = setInterval(() => setNow(clock.format(new Date())), 1000)
    return () => clearInterval(t)
  }, [])
  return now
}

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
export function ago(iso) {
  const minutes = (new Date(iso) - Date.now()) / 60000
  if (minutes > -60) return relative.format(Math.min(0, Math.round(minutes)), 'minute')
  if (minutes > -1440) return relative.format(Math.round(minutes / 60), 'hour')
  if (minutes > -43200) return relative.format(Math.round(minutes / 1440), 'day')
  return relative.format(Math.round(minutes / 43800), 'month')
}

export const longDate = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' })
