import type { ReactNode } from 'react'

const btn = 'inline-flex min-h-12 items-center justify-center rounded-full px-6 font-semibold transition-colors'
export const styles = {
  primary: `${btn} bg-hot text-page hover:bg-ink`,
  outline: `${btn} border border-soft/60 hover:border-ink hover:bg-ink hover:text-page`,
  onHot: `${btn} border-2 border-page hover:bg-page hover:text-ink focus-visible:outline-page`,
  onHotSolid: `${btn} bg-page text-ink hover:bg-ink hover:text-page focus-visible:outline-page`,
  link: 'font-semibold underline underline-offset-4 hover:text-hot',
  h2: 'text-4xl sm:text-6xl',
  section: 'wrap pt-20 sm:pt-28 lg:pt-40',
}

// A link that opens in a new tab.
export function Ext({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noreferrer" className={className}>{children}</a>
}
