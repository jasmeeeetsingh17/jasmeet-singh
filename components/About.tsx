import { about, resume } from '@/lib/data'
import { Clock } from './Clock'
import { Icon } from './Icon'
import { Spots } from './Spots'
import { styles } from './ui'

const card = 'spot lift rise rounded-3xl p-5 sm:p-7'
const arrow = 'size-5 shrink-0 fill-none stroke-current stroke-[2.2] transition-[translate] duration-300 [stroke-linecap:round] [stroke-linejoin:round]'

// A few cards about me.
export function About() {
  return (
    <section id="about" className={styles.section}>
      <h2 className={styles.h2}>About me</h2>
      <Spots className="mt-7 grid grid-cols-2 gap-4 sm:mt-10 sm:gap-7 lg:grid-cols-4">
        <div className={`${card} col-span-2 flex flex-col justify-center`}>
          <p className="text-xl leading-snug font-semibold sm:text-2xl sm:leading-snug">{about.intro}</p>
          <p className="mt-4 text-soft">{about.more}</p>
        </div>
        <div className={`${card} flex flex-col justify-between gap-6`}><Clock /></div>
        <a href="#contact" className={`${card} group flex flex-col justify-between gap-6`}>
          <span aria-hidden="true" className="beat mt-1 ml-1 size-4 rounded-full bg-accent" />
          <span>
            <span className="block text-lg leading-tight font-bold sm:text-xl">Open to work</span>
            <span className="mt-1.5 block text-[15px] leading-snug text-soft">Backend and full-stack roles</span>
            <span className="mt-4 flex items-center gap-2 font-semibold transition-colors group-hover:text-hot">Contact me<svg viewBox="0 0 24 24" aria-hidden="true" className={`${arrow} group-hover:translate-x-1`}><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
          </span>
        </a>
        <div className={`${card} col-span-2 lg:col-span-3`}>
          <h3 className="text-lg sm:text-xl">What I use most</h3>
          <ul className="mt-5 grid grid-cols-3 gap-x-2 gap-y-6 sm:grid-cols-6">
            {about.tools.map((t) => <li key={t} className="flex flex-col items-center gap-2.5 text-center text-[14px] leading-tight font-medium sm:text-[15px]"><Icon name={t} className="size-9" />{t}</li>)}
          </ul>
        </div>
        <a href={resume} download className={`${card} group col-span-2 flex items-center justify-between gap-4 lg:col-span-1 lg:flex-col lg:items-start`}>
          <span>
            <span className="block text-lg leading-tight font-bold sm:text-xl">My resume</span>
            <span className="mt-1.5 block text-[15px] text-soft">Download the PDF</span>
          </span>
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-coal"><svg viewBox="0 0 24 24" aria-hidden="true" className={`${arrow} group-hover:translate-y-0.5`}><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></svg></span>
        </a>
      </Spots>
    </section>
  )
}
