import { education } from '@/lib/data'
import { Certificates } from './Certificates'
import { styles } from './ui'

export function Education() {
  return (
    <section id="education" className={styles.section}>
      <h2 className={styles.h2}>Education</h2>
      <ul className="mt-8 border-t sm:mt-12 border-line">
        {education.map((e) => (
          <li key={e.id} className="flex items-center justify-between gap-4 border-b border-line py-5 sm:gap-6 sm:py-6">
            <div><h3 className="text-xl sm:text-2xl">{e.name}</h3><p className="mt-1 text-soft">{e.place}</p><p className="text-soft">{e.dates}</p></div>
            <p className="shrink-0 text-right leading-none"><span className={`block font-extrabold ${e.status ? 'text-2xl sm:text-4xl' : 'text-4xl sm:text-6xl'}`}>{e.status?.[0] ?? e.score}</span><span className="mt-1 block text-soft">{e.status?.[1] ?? 'CGPA'}</span></p>
          </li>
        ))}
      </ul>
      <Certificates />
    </section>
  )
}
