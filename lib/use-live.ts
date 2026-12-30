'use client'

import { useEffect, useState } from 'react'
import { load, sources, type LiveData, type LiveName } from './live'

function saved<K extends LiveName>(name: K): LiveData[K] | null {
  try {
    const hit = JSON.parse(sessionStorage.getItem(`live:${name}`) ?? 'null')
    return hit && Date.now() - hit.at < sources[name].minutes * 60000 ? hit.data : null
  } catch { return null }
}

// Starts from what the server sent. If the server had nothing, the browser tries once itself.
// Returns undefined while loading, null if the service can't be reached, otherwise the data.
export function useLive<K extends LiveName>(name: K, fromServer: LiveData[K] | null) {
  const [data, setData] = useState<LiveData[K] | null | undefined>(fromServer ?? undefined)
  useEffect(() => {
    if (fromServer) return
    let gone = false
    const kept = saved(name)
    Promise.resolve(kept ?? load(name)).then((fresh) => {
      if (fresh && !kept) {
        try { sessionStorage.setItem(`live:${name}`, JSON.stringify({ at: Date.now(), data: fresh })) } catch { /* storage is optional */ }
      }
      if (!gone) setData(fresh)
    })
    return () => { gone = true }
  }, [name, fromServer])
  return data
}

// The page itself can be a little old, so ask for today's numbers once it is open. Everything that shows them shares one request.
let today: Promise<LiveData['year'] | null> | undefined
export function useYear(fromServer: LiveData['year'] | null) {
  const first = useLive('year', fromServer)
  const [fresh, setFresh] = useState<LiveData['year'] | null>(null)
  useEffect(() => {
    let gone = false
    today ??= fetch('/api/contributions').then((r) => (r.ok ? r.json() : null)).catch(() => null)
    today.then((d) => { if (d && !gone) setFresh(d) })
    return () => { gone = true }
  }, [])
  return fresh ?? first
}
