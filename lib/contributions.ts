// The contribution calendar, read from GitHub's own public page. Runs on the server only, as browsers may not read that page.
import { load, user, type Day, type LiveData } from './live'

export async function contributions(init: RequestInit): Promise<LiveData['year'] | null> {
  try {
    const r = await fetch(`https://github.com/users/${user}/contributions`, { signal: AbortSignal.timeout(8000), ...init })
    if (!r.ok) throw new Error(`GitHub answered ${r.status}`)
    const html = await r.text()
    // Each day is a cell with its date and level; its count is in a tooltip that names the cell.
    const counts = new Map<string, number>()
    for (const [, id, text] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*([\d,]+|No) contribution/g)) counts.set(id, text === 'No' ? 0 : Number(text.replace(',', '')))
    const days: Day[] = []
    for (const [cell] of html.matchAll(/<td[^>]*\bdata-date="[^>]*>/g)) {
      const read = (name: string) => cell.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? ''
      const count = counts.get(read('id'))
      if (count === undefined) throw new Error('GitHub changed its calendar')
      days.push({ date: read('data-date'), count, level: Number(read('data-level')) })
    }
    if (days.length < 300) throw new Error('GitHub changed its calendar')
    days.sort((a, b) => a.date.localeCompare(b.date))
    return { total: days.reduce((sum, d) => sum + d.count, 0), days }
  } catch {
    return load('year', init) // a public copy of the same calendar, up to an hour older
  }
}
