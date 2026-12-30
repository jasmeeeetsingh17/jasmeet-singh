'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { resume } from '@/lib/data'
import { Logo } from './Logo'
import { ThemeSwitch } from './Theme'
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

// True once the page has moved, when the bar shrinks into a floating pill on wide screens.
function useMoved() {
  const [moved, setMoved] = useState(false)
  useEffect(() => {
    const read = () => setMoved(window.scrollY > 60)
    read()
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [])
  return moved
}

// The menu links, with one underline that slides to the link under the pointer, or back to the section being read.
function Links({ current }: { current: string }) {
  const list = useRef<HTMLUListElement>(null)
  const [over, setOver] = useState('')
  const [box, setBox] = useState({ left: 0, width: 0 })
  const target = over || current
  useEffect(() => {
    const el = list.current
    if (!el) return
    const measure = () => {
      const link = el.querySelector<HTMLElement>(`a[href="${target}"]`)
      if (link) setBox({ left: link.offsetLeft, width: link.offsetWidth })
    }
    measure()
    const size = new ResizeObserver(measure)
    size.observe(el)
    return () => size.disconnect()
  }, [target])
  return (
    <ul ref={list} onPointerLeave={() => setOver('')} className="relative flex">
      <li aria-hidden="true" style={{ width: box.width, translate: `${box.left}px 0` }} className={`pointer-events-none absolute inset-y-0 left-0 transition-[translate,width,opacity] duration-400 ease-[cubic-bezier(.3,1.35,.5,1)] ${target && box.width ? '' : 'opacity-0'}`}>
        <span className="absolute inset-x-4 bottom-1 h-0.5 rounded-full bg-hot" />
      </li>
      {nav.map(({ label, href }, i) => (
        <li key={href} style={{ '--i': i + 1 } as CSSProperties} className="drop">
          <a href={href} aria-current={current === href ? 'location' : undefined} onPointerEnter={() => setOver(href)} onFocus={() => setOver(href)} onBlur={() => setOver('')} className={`flex min-h-11 items-center px-4 font-medium transition-colors duration-300 ${target === href ? 'text-hot' : ''}`}>{label}</a>
        </li>
      ))}
    </ul>
  )
}

export function Header() {
  const current = useCurrent()
  const moved = useMoved()
  const here = (href: string) => (current === href ? 'location' : undefined)
  const spot = nav.findIndex((n) => n.href === current)
  return (
    <>
      <div aria-hidden="true" className="progress" />
      <header className="pointer-events-none sticky top-0 z-20 max-lg:bg-page/65 max-lg:backdrop-blur-xl max-lg:backdrop-saturate-150">
        <div className={`wrap pointer-events-auto flex h-14 items-center justify-between border border-transparent transition-all duration-500 max-lg:border-0 lg:h-16 lg:rounded-full ${moved ? 'lg:max-w-5xl lg:translate-y-2.5 lg:border-(--edge) lg:bg-page/80 lg:pr-2 lg:pl-4 lg:shadow-2xl lg:shadow-black/25 lg:backdrop-blur-xl lg:backdrop-saturate-150' : ''}`}>
          <a href="#top" className="drop group flex min-h-11 items-center gap-2.5 text-lg font-bold whitespace-nowrap max-[21rem]:gap-2 max-[21rem]:text-[15px]"><span className="transition-[rotate,scale] duration-300 group-hover:scale-110 group-hover:-rotate-8"><Logo /></span>Jasmeet Singh</a>
          <nav aria-label="Main" className="hidden items-center gap-3 lg:flex">
            <Links current={current} />
            <span style={{ '--i': 6 } as CSSProperties} className="drop"><ThemeSwitch /></span>
            <a href={resume} download style={{ '--i': 7 } as CSSProperties} className={`${styles.outline} drop`}>Resume</a>
          </nav>
          <div className="flex items-center gap-1 lg:hidden"><ThemeSwitch />
          <a href={resume} download className="flex min-h-11 items-center rounded-full border border-soft/60 px-5 font-semibold max-[21rem]:px-3.5 active:bg-ink active:text-page">Resume</a></div>
        </div>
      </header>
      {/* On phones the sections sit in a tab bar, within reach of a thumb. */}
      <nav aria-label="Sections" className="fixed inset-x-0 bottom-0 z-20 border-t border-(--edge) bg-page/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl backdrop-saturate-150 lg:hidden">
        <ul className="relative mx-auto grid max-w-xl overflow-x-clip grid-cols-5">
          <li aria-hidden="true" style={{ translate: `${Math.max(0, spot) * 100}% 0` }} className={`pointer-events-none absolute inset-y-0 left-0 w-1/5 transition-[translate,opacity] duration-400 ease-[cubic-bezier(.3,1.35,.5,1)] ${spot < 0 ? 'opacity-0' : ''}`}>
            <span className="mx-auto block h-0.5 w-8 rounded-full bg-hot" />
          </li>
          {nav.map(({ label, href, icon }) => (
            <li key={href}>
              <a href={href} aria-current={here(href)} className="tab relative flex h-(--tabs) flex-col items-center justify-center gap-1 text-[12px] font-medium text-soft transition-colors aria-[current]:text-hot">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5.5 transition-[translate,scale] duration-300 [[aria-current]>&]:-translate-y-0.5 [[aria-current]>&]:scale-110 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]"><path d={icon} /></svg>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
