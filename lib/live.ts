// Live data from free public APIs. None of them needs a key.
// The server fetches it and refreshes it in the background; the browser only asks if the server couldn't.
export const user = 'jasmeeeetsingh17'

export type Day = { date: string; count: number; level: number }
export type LiveData = {
  year: { total: number; days: Day[] }
  repos: { latest: { name: string; url: string; pushed: string }[]; languages: [name: string, repos: number][] }
}
export type LiveName = keyof LiveData

type Contributions = { total: { lastYear: number }; contributions: Day[] }
type Repo = { name: string; html_url: string; pushed_at: string; language: string | null; fork: boolean }

type Source<K extends LiveName> = { url: string; minutes: number; read: (json: unknown) => LiveData[K] }

export const sources: { [K in LiveName]: Source<K> } = {
  // One entry per day for the last year. Only used if GitHub's own calendar can't be read; see contributions.ts.
  year: {
    url: `https://github-contributions-api.jogruber.de/v4/${user}?y=last`,
    minutes: 60,
    read: (json) => {
      const d = json as Contributions
      return { total: d.total.lastYear, days: d.contributions.map(({ date, count, level }) => ({ date, count, level })) }
    },
  },
  repos: {
    url: `https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`,
    minutes: 15,
    read: (json) => {
      const own = (json as Repo[]).filter((r) => !r.fork && r.name !== user)
      const tally: Record<string, number> = {}
      own.forEach((r) => { if (r.language) tally[r.language] = (tally[r.language] ?? 0) + 1 })
      return {
        latest: own.slice(0, 4).map((r) => ({ name: r.name, url: r.html_url, pushed: r.pushed_at })),
        languages: Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 5),
      }
    },
  },
}

export async function load<K extends LiveName>(name: K, init?: RequestInit): Promise<LiveData[K] | null> {
  try {
    const r = await fetch(sources[name].url, { signal: AbortSignal.timeout(8000), ...init })
    return r.ok ? sources[name].read(await r.json()) : null
  } catch { return null }
}

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
export function ago(iso: string) {
  const minutes = (new Date(iso).getTime() - Date.now()) / 60000
  if (minutes > -60) return relative.format(Math.min(0, Math.round(minutes)), 'minute')
  if (minutes > -1440) return relative.format(Math.round(minutes / 60), 'hour')
  if (minutes > -43200) return relative.format(Math.round(minutes / 1440), 'day')
  return relative.format(Math.round(minutes / 43800), 'month')
}

export const longDate = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' })
