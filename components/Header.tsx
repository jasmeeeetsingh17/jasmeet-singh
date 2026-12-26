'use client'

import { useEffect, useState } from 'react'
import { resume } from '@/lib/data'
import { styles } from './ui'

// `icon` is the drawing used in the phone tab bar.
const nav = [
  { label: 'Projects', href: '#projects', icon: 'M3 5h18v11H3zM8 20h8M12 16v4' },
  { label: 'Experience', href: '#experience', icon: 'M3 8h18v12H3zM9 8V4h6v4M3 13h18' },
  { label: 'Skills', href: '#skills', icon: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14' },
  { label: 'Education', href: '#education', icon: 'M2 9l10-5 10 5-10 5zM6 11.5V17c3.5 2.6 8.5 2.6 12 0v-5.5' },
  { label: 'Contact', href: '#contact', icon: 'M3 5h18v14H3zM3 6.5l9 7 9-7' },
]

// The section being read, as an anchor like "#skills".
function useCurrent() {
  const [current, setCurrent] = useState('')
  useEffect(() => {
    const seen = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setCurrent(`#${e.target.id}`) })
    }, { rootMargin: '-45% 0px -50% 0px' })
    document.querySelectorAll('main > section[id]').forEach((s) => seen.observe(s))
    return () => seen.disconnect()
  }, [])
  return current
}

export function Header() {
  const current = useCurrent()
  const here = (href: string) => (current === href ? 'location' : undefined)
  return (
    <>
      <header className="sticky top-0 z-20 bg-page/85 backdrop-blur-md">
        <div className="wrap flex h-14 items-center justify-between lg:h-16">
          <a href="#top" className="flex min-h-11 items-center text-lg font-bold">Jasmeet Singh</a>
          <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
            {nav.map(({ label, href }) => <a key={href} href={href} aria-current={here(href)} className="flex min-h-11 items-center border-y-2 border-transparent font-medium transition-colors hover:text-hot aria-[current]:border-b-hot">{label}</a>)}
            <a href={resume} download className={styles.outline}>Resume</a>
          </nav>
          <a href={resume} download className="flex min-h-11 items-center rounded-full border border-soft/60 px-5 font-semibold active:bg-ink active:text-page lg:hidden">Resume</a>
        </div>
      </header>
      {/* On phones the sections sit in a tab bar, within reach of a thumb. */}
      <nav aria-label="Sections" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-page/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden">
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {nav.map(({ label, href, icon }) => (
            <li key={href}>
              <a href={href} aria-current={here(href)} className="tab flex h-(--tabs) flex-col items-center justify-center gap-1 text-[12px] font-medium text-soft transition-colors aria-[current]:text-hot">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5.5 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]"><path d={icon} /></svg>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
