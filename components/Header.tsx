'use client'

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { me, resume } from '@/lib/data'
import { Icon } from './Icon'
import { Logo } from './Logo'
import { ThemeSwitch } from './Theme'
import { Ext } from './ui'

// `icon` is the drawing used in the phone tab bar, and `short` a name that fits there.
const nav: { label: string; short?: string; href: string; icon: string }[] = [
  { label: 'Projects', href: '#projects', icon: 'M3 5h18v11H3zM8 20h8M12 16v4' },
  { label: 'Experience', short: 'Work', href: '#experience', icon: 'M3 8h18v12H3zM9 8V4h6v4M3 13h18' },
  { label: 'Skills', href: '#skills', icon: 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14' },
  { label: 'Education', href: '#education', icon: 'M2 9l10-5 10 5-10 5zM6 11.5V17c3.5 2.6 8.5 2.6 12 0v-5.5' },
  { label: 'About', href: '#about', icon: 'M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20.5c0-3.6 3.4-6 8-6s8 2.4 8 6' },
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

// True while scrolling down, when phones tuck the top bar away and wide screens draw the bar in.
function useDown() {
  const [down, setDown] = useState(false)
  useEffect(() => {
    let last = window.scrollY
    const read = () => {
      const y = window.scrollY
      if (y <= 60) setDown(false)
      else if (Math.abs(y - last) > 8) setDown(y > last) // Smaller moves are jitter, not a change of direction.
      else return
      last = y
    }
    window.addEventListener('scroll', read, { passive: true })
    return () => window.removeEventListener('scroll', read)
  }, [])
  return down
}

// Where a menu link sits in the list, kept up to date when the list changes size.
function useBox(list: RefObject<HTMLUListElement | null>, href: string) {
  const [box, setBox] = useState({ left: 0, width: 0 })
  useEffect(() => {
    const el = list.current
    if (!el) return
    const measure = () => {
      const link = el.querySelector<HTMLElement>(`a[href="${href}"]`)
      if (link) setBox({ left: link.getBoundingClientRect().left - el.getBoundingClientRect().left, width: link.offsetWidth })
    }
    measure()
    const size = new ResizeObserver(measure)
    size.observe(el)
    return () => size.disconnect()
  }, [list, href])
  return box
}

const glide = 'pointer-events-none absolute left-0 transition-[translate,width,opacity] duration-400 ease-[cubic-bezier(.3,1.35,.5,1)]'

// The menu links. The underline stays on the section being read, and a soft pill follows the pointer or keyboard focus.
function Links({ current }: { current: string }) {
  const list = useRef<HTMLUListElement>(null)
  const [over, setOver] = useState('')
  const line = useBox(list, current)
  const pill = useBox(list, over)
  const reading = nav.some((n) => n.href === current)
  return (
    <ul ref={list} onPointerLeave={() => setOver('')} className="relative flex">
      <li aria-hidden="true" style={{ width: pill.width, translate: `${pill.left}px 0` }} className={`${glide} inset-y-0.5 rounded-full bg-ink/8 ${over ? '' : 'opacity-0'}`} />
      <li aria-hidden="true" style={{ width: line.width, translate: `${line.left}px 0` }} className={`${glide} inset-y-0 ${reading ? '' : 'opacity-0'}`}>
        <span className="absolute inset-x-3 xl:inset-x-4 bottom-1.5 h-0.5 rounded-full bg-hot" />
      </li>
      {nav.map(({ label, href }, i) => (
        <li key={href} style={{ '--i': i + 1 } as CSSProperties} className="drop relative">
          <a href={href} aria-current={current === href ? 'location' : undefined} onPointerEnter={() => setOver(href)} onFocus={() => setOver(href)} onBlur={() => setOver('')} className="flex min-h-11 items-center rounded-full px-3 xl:px-4 font-medium text-soft transition-colors duration-300 hover:text-ink focus-visible:text-ink aria-[current]:text-hot">{label}</a>
        </li>
      ))}
    </ul>
  )
}

export function Header() {
  const current = useCurrent()
  const down = useDown()
  const here = (href: string) => (current === href ? 'location' : undefined)
  const spot = nav.findIndex((n) => n.href === current)
  return (
    <>
      <div aria-hidden="true" className="progress" />
      <header className={`pointer-events-none sticky top-0 z-20 transition-[translate] duration-300 has-focus-visible:translate-y-0 ${down ? 'max-lg:-translate-y-full' : ''} max-lg:bg-page/65 max-lg:backdrop-blur-xl max-lg:backdrop-saturate-150`}>
        {/* On wide screens the bar starts as wide as the page content, draws in while scrolling down and opens up again on the way back. The links stay in the middle. */}
        <div className={`wrap pointer-events-auto flex h-14 items-center justify-between lg:grid lg:h-16 lg:translate-y-2.5 lg:grid-cols-[1fr_auto_1fr] lg:rounded-full lg:border lg:border-(--edge) lg:bg-page/85 lg:pr-4 lg:pl-2.5 lg:shadow-2xl lg:shadow-black/25 lg:backdrop-blur-xl lg:backdrop-saturate-150 lg:transition-[width] lg:duration-500 lg:ease-[cubic-bezier(.3,1.2,.4,1)] lg:has-[.profiles_:focus-visible]:w-[min(77rem,calc(100%-2*clamp(1.25rem,4vw,3.5rem)))] ${down ? 'lg:w-[min(61rem,calc(100%-2*clamp(1.25rem,4vw,3.5rem)))]' : 'lg:w-[min(77rem,calc(100%-2*clamp(1.25rem,4vw,3.5rem)))]'}`}>
          <a href="#top" aria-label={`${me.name}, back to top`} className="drop group flex w-fit items-center rounded-full max-lg:-ml-1.5">
            <span className="grid size-11 shrink-0 place-items-center transition-[rotate,scale] duration-300 group-hover:scale-110 group-hover:-rotate-8"><Logo /></span>
            {/* My name shows at the top of the page and folds away with the profiles. Smaller screens have no room for it. */}
            <span aria-hidden="true" className={`hidden overflow-clip text-lg font-bold whitespace-nowrap transition-[max-width,opacity,translate] duration-400 ease-out xl:block ${down ? 'max-w-0 -translate-x-2 opacity-0' : 'max-w-40'}`}><span className="pr-2 pl-1.5">{me.name}</span></span>
          </a>
          <nav aria-label="Main" className="hidden lg:block"><Links current={current} /></nav>
          <div className="hidden items-center justify-end lg:flex">
            {/* My profiles fold away while scrolling down and come back on the way up. They stay if one has keyboard focus. */}
            <div className={`profiles hidden items-center overflow-clip [overflow-clip-margin:.5rem] transition-[width,opacity,visibility] duration-400 ease-out has-focus-visible:visible has-focus-visible:w-[5.5rem] has-focus-visible:opacity-100 xl:flex ${down ? 'invisible w-0 opacity-0' : 'w-[5.5rem]'}`}>
              {(['GitHub', 'LinkedIn'] as const).map((name, i) => (
                <span key={name} style={{ '--i': i + 7 } as CSSProperties} className="drop">
                  <Ext href={name === 'GitHub' ? me.github : me.linkedin} className="grid size-11 place-items-center rounded-full transition-colors hover:text-hot"><Icon name={name} /><span className="sr-only">{name} (opens in a new tab)</span></Ext>
                </span>
              ))}
            </div>
            <span style={{ '--i': 9 } as CSSProperties} className="drop"><ThemeSwitch /></span>
            <a href={resume} download style={{ '--i': 10 } as CSSProperties} className="drop ml-2 inline-flex min-h-10 items-center rounded-full border px-5 font-semibold transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-page border-accent bg-accent text-coal">Resume</a>
          </div>
          <div className="flex items-center gap-1 lg:hidden"><ThemeSwitch />
          <a href={resume} download className="flex min-h-11 items-center rounded-full border border-soft/60 px-5 font-semibold max-[21rem]:px-3.5 active:bg-ink active:text-page">Resume</a></div>
        </div>
      </header>
      {/* On phones the sections sit in a floating bar, within reach of a thumb. */}
      <nav aria-label="Sections" className="fixed inset-x-3 bottom-[max(.75rem,env(safe-area-inset-bottom))] z-20 mx-auto max-w-lg rounded-[1.4rem] border border-(--edge) bg-page/85 px-1 shadow-2xl shadow-black/40 backdrop-blur-xl backdrop-saturate-150 lg:hidden">
        <ul className="relative grid grid-cols-6">
          <li aria-hidden="true" style={{ translate: `${Math.max(0, spot) * 100}% 0` }} className={`pointer-events-none absolute inset-y-0 left-0 w-1/6 transition-[translate,opacity] duration-400 ease-[cubic-bezier(.3,1.35,.5,1)] ${spot < 0 ? 'opacity-0' : ''}`}>
            <span className="absolute inset-x-0.5 inset-y-1 rounded-[1.1rem] bg-hot/15" />
          </li>
          {nav.map(({ label, short, href, icon }) => (
            <li key={href}>
              <a href={href} aria-current={here(href)} className="tab relative flex h-(--tabs) flex-col items-center justify-center gap-1 text-[11.5px] max-[23rem]:text-[11px] max-[21rem]:text-[10px] font-medium text-soft transition-colors aria-[current]:text-hot">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5.5 transition-[translate,scale] duration-300 [[aria-current]>&]:-translate-y-0.5 [[aria-current]>&]:scale-110 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]"><path d={icon} /></svg>
                {short ?? label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
