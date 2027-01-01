import type { ReactNode } from 'react'

const btn = 'inline-flex min-h-12 items-center justify-center rounded-full px-6 font-semibold transition-[color,background-color,border-color,translate,scale] duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-97'
// `accent` and `coal` are the same in both modes; `page`, `ink` and `hot` change.
export const styles = {
  primary: `${btn} bg-accent text-coal hover:bg-ink hover:text-page`,
  outline: `${btn} border border-soft/60 hover:border-ink hover:bg-ink hover:text-page`,
  onHot: `${btn} border-2 border-coal hover:bg-coal hover:text-white focus-visible:outline-coal`,
  onHotSolid: `${btn} bg-coal text-white hover:bg-white hover:text-coal focus-visible:outline-coal`,
  link: 'font-semibold underline underline-offset-4 hover:text-hot',
  h2: 'slide text-4xl sm:text-5xl',
  // The negative scroll margin keeps menu links from stopping too far above the heading.
  section: 'glow wrap pt-18 -scroll-mt-10 sm:pt-28 sm:-scroll-mt-14',
}

// A link that opens in a new tab.
export function Ext({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className={className}>{children}</a>
}

// A project's technologies, as small tags. With `cap`, phones show that many and count the rest.
export function Tags({ list, cap = list.length, className }: { list: string[]; cap?: number; className?: string }) {
  const tag = 'rounded-full border border-(--edge) bg-ink/5 px-2.5 py-0.5 text-[13px] sm:px-3 sm:text-sm text-soft'
  const more = list.length - cap
  return <ul className={`flex flex-wrap gap-1.5 sm:gap-2 ${className ?? ''}`}>{list.map((s, i) => <li key={s} className={`${tag} ${i < cap ? '' : 'max-sm:hidden'}`}>{s}</li>)}{more > 0 && <li className={`${tag} sm:hidden`}>+{more}<span className="sr-only"> more, listed under Features</span></li>}</ul>
}

// The arrow on links that leave the site.
export function Out() {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className="out mt-0.5 size-[1.1em] shrink-0 fill-none stroke-current stroke-[2.2] [stroke-linecap:round] [stroke-linejoin:round]"><path d="M7 17L17 7M8 7h9v9" /></svg>
}
