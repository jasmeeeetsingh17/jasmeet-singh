import type { CSSProperties } from 'react'
import { skills } from '@/lib/data'
import { Icon } from './Icon'
import { Spots } from './Spots'
import { styles } from './ui'

export function Skills() {
  return (
    <section id="skills" className={styles.section}>
      <h2 className={styles.h2}>Skills</h2>
      {/* On phones it is all one card, with the skills laid out like apps on a home screen. */}
      <Spots className="bundle mt-7 grid grid-cols-1 max-sm:glass max-sm:rounded-3xl max-sm:px-4 sm:mt-10 sm:gap-7 lg:grid-cols-6">
        {Object.entries(skills).map(([area, list]) => {
          // The longer lists sit two to a row, the shorter ones three.
          const long = list.length > 4
          return (
            <div key={area} className={`spot rise py-5 transition-[translate] duration-300 hover:-translate-y-1 sm:rounded-3xl sm:p-8 ${long ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
              <h3 className="text-lg capitalize max-sm:px-1 sm:text-2xl">{area}</h3>
              <ul className={`mt-4 grid grid-cols-4 gap-x-1 gap-y-5 max-[23rem]:grid-cols-3 sm:mt-6 sm:grid-cols-2 sm:gap-x-4 sm:gap-y-6 ${long ? 'sm:grid-cols-3' : 'sm:max-lg:grid-cols-4'}`}>
                {list.map((s, i) => (
                  <li key={s} style={{ '--i': i } as CSSProperties} className="pop group flex items-center gap-3 text-base leading-tight font-medium transition-colors hover:text-hot max-sm:flex-col max-sm:gap-2 max-sm:text-center max-sm:text-[12px]">
                    <Icon name={s} className="size-8 sm:size-7 transition-[translate,scale] duration-300 group-hover:-translate-y-1 group-hover:scale-115" />{s}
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
