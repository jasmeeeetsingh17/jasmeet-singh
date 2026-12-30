import { me, resume } from '@/lib/data'
import { Icon } from './Icon'
import { Ext } from './ui'

const link = 'flex min-h-9 items-center gap-2.5 text-soft transition-colors hover:text-ink'
const pages = ['Projects', 'Experience', 'Skills', 'Education', 'Contact']

export function Footer() {
  return (
    <footer className="wrap pt-14 pb-[calc(1.5rem+var(--tabs)+env(safe-area-inset-bottom))] sm:pt-20">
      <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-[2fr_1fr_1fr]">
        <div className="max-sm:col-span-2">
          <p className="text-2xl font-extrabold [font-stretch:115%]">{me.name}</p>
          <p className="mt-2 max-w-xs text-soft">Backend and full-stack developer in Delhi, India.</p>
        </div>
        <nav aria-label="Footer">
          <h2 className="mb-2 text-base font-bold tracking-normal [font-stretch:100%]">Sections</h2>
          {pages.map((p) => <a key={p} href={`#${p.toLowerCase()}`} className={link}>{p}</a>)}
        </nav>
        <div>
          <h2 className="mb-2 text-base font-bold tracking-normal [font-stretch:100%]">Find me</h2>
          <a href={`mailto:${me.email}`} className={link}><Icon name="Email" />Email</a>
          <Ext href={me.github} className={link}><Icon name="GitHub" />GitHub</Ext>
          <Ext href={me.linkedin} className={link}><Icon name="LinkedIn" />LinkedIn</Ext>
          <a href={resume} download className={link}><Icon name="Resume" />Resume</a>
        </div>
      </div>
      <div className="mt-12 flex flex-wrap items-center justify-between gap-x-6 border-t border-line pt-4 text-soft">
        <p>© {new Date().getFullYear()} {me.name}</p>
        <a href="#top" className="flex min-h-11 items-center font-semibold hover:text-ink">Back to top</a>
      </div>
    </footer>
  )
}
