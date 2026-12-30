import type { ReactNode } from 'react'

const btn = 'inline-flex min-h-12 items-center justify-center rounded-full px-6 font-semibold transition-colors'
// `accent` and `coal` are the same in both modes; `page`, `ink` and `hot` change.
export const styles = {
  primary: `${btn} bg-accent text-coal hover:bg-ink hover:text-page`,
  outline: `${btn} border border-soft/60 hover:border-ink hover:bg-ink hover:text-page`,
  onHot: `${btn} border-2 border-coal hover:bg-coal hover:text-white focus-visible:outline-coal`,
  onHotSolid: `${btn} bg-coal text-white hover:bg-white hover:text-coal focus-visible:outline-coal`,
  link: 'font-semibold underline underline-offset-4 hover:text-hot',
  h2: 'text-4xl sm:text-6xl',
  section: 'wrap pt-20 sm:pt-28 lg:pt-40',
}

// A link that opens in a new tab.
export function Ext({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className={className}>{children}</a>
}

// The arrow on links that leave the site.
export function Out() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 size-[1.1em] shrink-0 fill-none stroke-current stroke-[2.2] [stroke-linecap:round] [stroke-linejoin:round]"><path d="M7 17L17 7M8 7h9v9" /></svg>
}

export function Chips({ items, className = '' }: { items: string[]; className?: string }) {
  return <span className={`flex flex-wrap gap-2 ${className}`}>{items.map((x) => <span key={x} className="rounded-full border border-line px-3 py-1 text-[15px] text-soft">{x}</span>)}</span>
}

// A section's heading, with the endpoint that serves the same content.
export function Heading({ children, api }: { children: ReactNode; api: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <h2 className={styles.h2}>{children}</h2>
      <a href={api} target="_blank" rel="noreferrer" className="flex min-h-11 items-center gap-2.5 rounded-full border border-line px-4 font-mono text-[14px] text-soft transition-colors hover:border-soft hover:text-ink"><span className="font-bold text-hot">GET</span>{api}</a>
    </div>
  )
}
