import { experience } from '@/lib/data'
import { Spots } from './Spots'
import { styles } from './ui'

// A timeline, latest first. The line fills with colour as you read down it.
export function Experience() {
  return (
    <section id="experience" className={styles.section}>
      <h2 className={styles.h2}>Experience</h2>
      <ol className="relative mt-7 space-y-10 pl-7 sm:mt-10 sm:space-y-16 sm:pl-14">
        <li aria-hidden="true" className="absolute inset-y-2 left-[7px] w-0.5 bg-line sm:left-[11px]"><span className="line-fill block size-full origin-top bg-accent" /></li>
        {experience.map((j) => (
          <li key={j.id} className="relative grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
            <span aria-hidden="true" className="absolute top-2 -left-7 size-4 rounded-full border-[3px] border-accent bg-page sm:-left-14 sm:size-6 sm:border-4" />
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="font-semibold text-hot">{j.dates}</p>
              <h3 className="mt-1 text-2xl font-extrabold sm:mt-2 [font-stretch:115%] sm:text-4xl">{j.org}</h3>
              <p className="mt-1 text-soft sm:mt-2 sm:text-lg">{j.role}</p>
            </div>
            <Spots as="ul" className="bundle grid max-sm:glass max-sm:rounded-3xl max-sm:px-4 sm:grid-cols-2 sm:gap-6">
              {j.points.map((x) => (
                <li key={x} className="spot rise flex gap-3 py-3.5 max-sm:text-base max-sm:leading-normal sm:gap-4 sm:rounded-3xl sm:p-6">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 size-5 shrink-0 sm:size-6 fill-none stroke-accent stroke-[2.4] [stroke-linecap:round] [stroke-linejoin:round]"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
                  <span>{x}</span>
                </li>
              ))}
            </Spots>
          </li>
        ))}
      </ol>
    </section>
  )
}
