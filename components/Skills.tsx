import type { CSSProperties } from 'react'
import { skills } from '@/lib/data'
import { Icon } from './Icon'
import { Spots } from './Spots'
import { styles } from './ui'

export function Skills() {
  return (
    <section id="skills" className={styles.section}>
      <h2 className={styles.h2}>Skills</h2>
      <Spots className="mt-7 grid grid-cols-1 gap-4 sm:mt-10 sm:gap-7 lg:grid-cols-6">
        {Object.entries(skills).map(([area, list]) => {
          // The longer lists sit two to a row, the shorter ones three.
          const long = list.length > 4
          return (
            <div key={area} className={`spot rise rounded-3xl p-5 transition-[translate] duration-300 hover:-translate-y-1 sm:p-8 ${long ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
              <h3 className="text-xl capitalize sm:text-2xl">{area}</h3>
              <ul className={`mt-5 grid grid-cols-2 gap-x-4 gap-y-4 sm:mt-6 sm:gap-y-6 ${long ? 'sm:grid-cols-3' : 'sm:max-lg:grid-cols-4'}`}>
                {list.map((s, i) => (
                  <li key={s} style={{ '--i': i } as CSSProperties} className="pop group flex items-center gap-3 text-[15px] leading-tight font-medium transition-colors hover:text-hot max-sm:gap-2 sm:text-base">
                    <Icon name={s} className="size-7 transition-[translate,scale] duration-300 group-hover:-translate-y-1 group-hover:scale-115" />{s}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </Spots>
    </section>
  )
}
