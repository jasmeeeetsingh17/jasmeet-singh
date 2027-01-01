import type { CSSProperties } from 'react'
import { me, projects, resume } from '@/lib/data'
import { Icon } from './Icon'
import { Logo } from './Logo'
import { Ext, Out } from './ui'

const tile = 'group flex min-h-14 items-center gap-3 max-[22rem]:gap-2 max-[22rem]:px-3 rounded-2xl border border-(--edge) bg-ink/5 px-4 font-semibold transition-[background-color,border-color,translate] duration-300 hover:-translate-y-1 hover:border-hot active:scale-97'
const icon = 'size-5 transition-[scale,color] duration-300 group-hover:scale-120 group-hover:text-hot'

// My name across the full width. Each letter rises into place as the footer scrolls in.
function BigName() {
  let n = 0
  return (
    <p aria-hidden="true" className="big-name mt-5 flex justify-between overflow-clip font-extrabold select-none sm:mt-6">
      {me.name.split(' ').map((word) => (
        <span key={word} className="flex">{[...word].map((letter, i) => <span key={i} style={{ '--i': n++ } as CSSProperties} className="letter">{letter}</span>)}</span>
      ))}
    </p>
  )
}

export function Footer() {
  return (
    <footer className="glow wrap pt-14 pb-[calc(1.5rem+var(--dock))] sm:pt-24 lg:pb-8">
      <div className="glass rise rounded-3xl p-5 sm:p-8 lg:p-10">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Logo />
            <div>
              <p className="text-lg leading-tight font-extrabold min-[24rem]:text-xl [font-stretch:115%] sm:text-2xl">{me.name}</p>
              <p className="text-soft">Delhi, India</p>
            </div>
          </div>
          <a href="#top" className="group flex min-h-12 items-center gap-3 font-semibold">
            <span className="max-sm:sr-only">Back to top</span>
            <span className="grid size-12 shrink-0 place-items-center rounded-full border border-soft/60 transition-colors duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-coal">
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5 fill-none stroke-current stroke-[2.2] transition-[translate] duration-300 [stroke-linecap:round] [stroke-linejoin:round] group-hover:-translate-y-1"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
            </span>
          </a>
        </div>
        {/* Phones have these same links just above, in Contact. */}
        <div className="mt-8 grid grid-cols-2 gap-4 max-sm:hidden lg:grid-cols-4">
          <a href={`mailto:${me.email}`} className={tile}><Icon name="Email" className={icon} />Email</a>
          <Ext href={me.github} className={tile}><Icon name="GitHub" className={icon} />GitHub</Ext>
          <Ext href={me.linkedin} className={tile}><Icon name="LinkedIn" className={icon} />LinkedIn</Ext>
          <a href={resume} download className={tile}><Icon name="Resume" className={icon} />Resume</a>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-8 border-t border-(--edge) pt-4 text-soft sm:mt-8 sm:pt-5">
          {/* The menu already covers the sections, so these open the projects themselves. */}
          <nav aria-label="Live projects" className="grid grid-cols-2 items-center gap-x-7 max-[22rem]:gap-x-2 max-[22rem]:text-base max-sm:w-full sm:flex sm:flex-wrap">
            <p className="font-semibold text-ink max-sm:col-span-2 max-sm:pt-1">Try my projects</p>
            {projects.filter((p) => p.links.live).map((p) => <Ext key={p.id} href={p.links.live!} className="underlined flex min-h-11 w-fit items-center gap-1.5 transition-colors hover:text-ink">{p.name}<Out /></Ext>)}
          </nav>
          <p className="max-sm:mt-2 max-sm:w-full max-sm:border-t max-sm:border-(--edge) max-sm:pt-4 max-sm:text-center">© {new Date().getFullYear()} {me.name}</p>
        </div>
      </div>
      <BigName />
    </footer>
  )
}
