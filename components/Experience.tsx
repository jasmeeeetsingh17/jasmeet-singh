import { experience } from '@/lib/data'
import { Tilt } from './Tilt'
import { styles } from './ui'

export function Experience() {
  return (
    <section id="experience" className={styles.section}>
      <h2 className={styles.h2}>Experience</h2>
      <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-12 sm:gap-6 lg:grid-cols-2">
        {experience.map((j) => (
          <article key={j.id} className="rise">
            <Tilt className="rounded-3xl bg-panel p-6 sm:p-10">
              <h3 className="text-3xl [--z:60px]">{j.org}</h3>
              <p className="mt-2 text-lg [--z:42px]">{j.role}</p>
              <p className="text-soft [--z:42px]">{j.dates}</p>
              <ul className="mt-6 list-disc space-y-2 pl-5 [--z:22px] marker:text-hot">{j.points.map((x) => <li key={x}>{x}</li>)}</ul>
            </Tilt>
          </article>
        ))}
      </div>
    </section>
  )
}
