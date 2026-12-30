import { experience } from '@/lib/data'
import { Spots } from './Spots'
import { Heading, styles } from './ui'

// A timeline, latest first. The line fills with colour as you read down it.
export function Experience() {
  return (
    <section id="experience" className={styles.section}>
      <Heading api="/api/experience">Experience</Heading>
      <ol className="relative mt-8 space-y-12 pl-8 sm:mt-14 sm:space-y-20 sm:pl-14">
        <li aria-hidden="true" className="absolute inset-y-2 left-[7px] w-0.5 bg-line sm:left-[11px]"><span className="line-fill block size-full origin-top bg-accent" /></li>
        {experience.map((j) => (
          <li key={j.id} className="relative grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
            <span aria-hidden="true" className="absolute top-2 -left-8 size-4 rounded-full border-[3px] border-accent bg-page sm:-left-14 sm:size-6 sm:border-4" />
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="font-semibold text-hot">{j.dates}</p>
              <h3 className="mt-2 text-3xl font-extrabold [font-stretch:115%] sm:text-4xl">{j.org}</h3>
              <p className="mt-2 text-lg text-soft">{j.role}</p>
            </div>
            <Spots as="ul" className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              {j.points.map((x) => (
                <li key={x} className="spot rise flex gap-4 rounded-2xl p-5 sm:flex-col sm:gap-5 sm:rounded-3xl sm:p-7">
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="mt-0.5 size-6 shrink-0 fill-none stroke-accent stroke-[2.4] [stroke-linecap:round] [stroke-linejoin:round]"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
                  <span className="sm:text-lg sm:leading-snug">{x}</span>
                </li>
              ))}
            </Spots>
          </li>
        ))}
      </ol>
    </section>
  )
}
