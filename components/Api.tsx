'use client'

import { useEffect, useRef, useState } from 'react'
import { styles } from './ui'

type Endpoint = { path: string; about: string }
type Reply = { path: string; status: number; ok: boolean; ms: number; size: number; body: string }

// Colours a line of JSON: names, then text, then numbers and the like.
function Json({ text }: { text: string }) {
  const parts = text.split(/("(?:\\.|[^"\\])*"(?:\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?)/)
  return <>{parts.map((p, i) => i % 2 === 0 ? p : <span key={i} className={p.endsWith(':') ? 'text-ink font-semibold' : p.startsWith('"') ? 'text-soft' : 'text-hot'}>{p}</span>)}</>
}

// Sends real requests to this site's own API and shows what comes back.
export function Api({ endpoints, site }: { endpoints: Endpoint[]; site: string }) {
  const box = useRef<HTMLDivElement>(null)
  const latest = useRef(0)
  const [path, setPath] = useState(endpoints[0].path)
  const [reply, setReply] = useState<Reply | null>(null)
  const [copied, setCopied] = useState(false)

  async function call(to: string) {
    const turn = ++latest.current
    setPath(to)
    const start = performance.now()
    let next: Reply
    try {
      const r = await fetch(to, { cache: 'no-store' })
      const raw = await r.text()
      // The browser's own timing of the request, which leaves out whatever else the page was busy with.
      const timed = performance.getEntriesByName(new URL(to, window.location.href).href).at(-1)?.duration
      const ms = Math.round(timed || performance.now() - start)
      const lines = JSON.stringify(JSON.parse(raw), null, 2).split('\n')
      const body = lines.length > 160 ? `${lines.slice(0, 160).join('\n')}\n… ${lines.length - 160} more lines` : lines.join('\n')
      next = { path: to, status: r.status, ok: r.ok, ms, size: new Blob([raw]).size, body }
    } catch {
      next = { path: to, status: 0, ok: false, ms: 0, size: 0, body: 'No answer. Check your connection and send it again.' }
    }
    if (turn === latest.current) setReply(next)
  }
  // The first request goes out when the section comes into view.
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); call(endpoints[0].path) } }, { rootMargin: '100px' })
    if (box.current) seen.observe(box.current)
    return () => seen.disconnect()
  }, [endpoints])

  const curl = `curl ${site}${path}`
  async function copy() {
    try { await navigator.clipboard.writeText(curl); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { /* it can still be selected by hand */ }
  }
  const waiting = reply?.path !== path
  return (
    <section id="api" className={styles.section}>
      <h2 className={styles.h2}>This site has an API</h2>
      <p className="mt-5 max-w-2xl text-lg text-soft">The content of this page is also served as JSON. Pick an endpoint to send a real request.</p>
      <div ref={box} className="mt-8 grid grid-cols-1 overflow-hidden rounded-[1.75rem] border border-line bg-panel sm:rounded-[2.5rem] lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <div role="group" aria-label="Endpoints" className="swipe flex gap-2 overflow-x-auto border-line p-4 max-lg:border-b sm:p-6 lg:flex-col lg:border-r lg:p-8">
          {endpoints.map((e) => (
            <button key={e.path} type="button" aria-pressed={e.path === path} onClick={() => call(e.path)}
              className={`shrink-0 rounded-2xl border px-4 py-3 text-left transition-colors ${e.path === path ? 'border-accent bg-accent text-coal' : 'border-line hover:border-soft'}`}>
              <span className="flex gap-3 font-mono text-[15px]"><span className={`font-bold ${e.path === path ? '' : 'text-hot'}`}>GET</span>{e.path}</span>
              <span className={`mt-0.5 hidden text-[15px] lg:block ${e.path === path ? '' : 'text-soft'}`}>{e.about}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line py-3 pr-3 pl-5 sm:pl-8">
            <code className="overflow-x-auto font-mono text-[14px] whitespace-nowrap text-soft [scrollbar-width:none]">{curl}</code>
            <button type="button" onClick={copy} className="min-h-11 shrink-0 rounded-full border border-line px-4 text-[15px] font-semibold hover:border-soft"><span role="status">{copied ? 'Copied' : 'Copy'}</span></button>
          </div>
          <p role="status" className="flex min-h-12 flex-wrap items-center gap-x-5 px-5 pt-3 font-mono text-[14px] text-soft sm:px-8">
            {waiting || !reply ? 'Sending…' : <>
              <span className="flex items-center gap-2 font-bold text-ink"><span aria-hidden="true" className={`size-2.5 rounded-full ${reply.ok ? 'bg-emerald-500' : 'bg-red-500'}`} />{reply.status ? `${reply.status} ${reply.ok ? 'OK' : 'Error'}` : 'Failed'}</span>
              {reply.status > 0 && <><span>{reply.ms} ms</span><span>{(reply.size / 1024).toFixed(1)} KB</span></>}
            </>}
          </p>
          <pre tabIndex={0} aria-label="Response" className={`h-72 overflow-auto px-5 pt-3 pb-6 font-mono text-[14px] leading-relaxed text-soft transition-opacity sm:h-96 sm:px-8 ${waiting ? 'opacity-40' : ''}`}>{reply && <Json text={reply.body} />}</pre>
        </div>
      </div>
    </section>
  )
}
