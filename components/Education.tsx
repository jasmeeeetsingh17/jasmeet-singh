import { education, type Course } from '@/lib/data'
import { Certificates } from './Certificates'
import { Spots } from './Spots'
import { styles } from './ui'

// The CGPA as a ring, out of 10.
function Score({ value }: { value: string }) {
  return (
    <div className="relative grid size-17 shrink-0 sm:size-24 place-items-center transition-[scale,filter] duration-300 group-hover:scale-108 group-hover:drop-shadow-[0_0_14px_rgb(255_91_46/.5)]">
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 -rotate-90 fill-none stroke-[7]">
        <circle cx="50" cy="50" r="44" className="stroke-line" />
        <circle cx="50" cy="50" r="44" pathLength={10} strokeDasharray={`${value} 10`} className="ring-fill stroke-accent" />
      </svg>
      <p className="text-center leading-none"><span className="block text-xl font-extrabold sm:text-3xl">{value}</span><span className="mt-0.5 block text-[12px] sm:mt-1 sm:text-[13px] text-soft">CGPA</span></p>
    </div>
  )
}

const Text = ({ e, big }: { e: Course; big?: boolean }) => (
  <div>
    <h3 className={big ? 'text-4xl max-[21rem]:text-[1.75rem] leading-none font-extrabold [font-stretch:115%] sm:text-5xl' : 'text-lg sm:text-2xl'}>{e.name}</h3>
    <p className={big ? 'mt-4 text-lg font-medium sm:text-xl' : 'mt-1.5 text-soft max-sm:text-[15px] max-sm:leading-normal'}>{e.place}</p>
    <p className={big ? 'mt-1 font-medium' : 'text-soft max-sm:text-[15px]'}>{e.dates}</p>
  </div>
)

export function Education() {
  const now = education.filter((e) => e.status)
  const done = education.filter((e) => !e.status)
  return (
    <section id="education" className={styles.section}>
      <h2 className={styles.h2}>Education</h2>
      <div className="mt-7 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* What I'm studying now, in colour; what I've finished beside it. */}
        {now.map((e) => (
          <article key={e.id} className="sheen rise flex flex-col justify-between gap-7 sm:gap-10 rounded-[1.75rem] bg-accent p-6 text-coal sm:p-8">
            <p className="flex w-fit items-center gap-2.5 rounded-full bg-coal px-5 py-2 font-semibold text-white"><span aria-hidden="true" className="beat size-2.5 rounded-full bg-accent" />{e.status!.join(' ')}</p>
            <Text e={e} big />
          </article>
        ))}
        <Spots as="ul" className="bundle grid max-sm:glass max-sm:rounded-3xl max-sm:px-5 sm:gap-7">
          {done.map((e) => (
            <li key={e.id} className="rise flex items-center justify-between gap-4 sm:gap-5 spot group py-5 sm:rounded-[1.75rem] transition-[translate] duration-300 hover:-translate-y-1 sm:px-8 sm:py-5"><Text e={e} /><Score value={e.score!} /></li>
          ))}
        </Spots>
      </div>
      <Certificates />
    </section>
  )
}
