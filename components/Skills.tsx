import { skills } from '@/lib/data'
import { Icon } from './Icon'
import { styles } from './ui'

export function Skills() {
  return (
    <section id="skills" className={styles.section}>
      <h2 className={styles.h2}>Skills</h2>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:mt-5 sm:gap-5 lg:grid-cols-6">
        {Object.entries(skills).map(([area, list]) => {
          // The longer lists sit two to a row, the shorter ones three.
          const long = list.length > 4
          return (
            <div key={area} className={`rounded-3xl border border-line bg-panel p-5 sm:p-8 ${long ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
              <h3 className="text-2xl capitalize">{area}</h3>
              <ul className={`mt-6 grid grid-cols-2 gap-x-4 gap-y-6 ${long ? 'sm:grid-cols-3' : 'sm:max-lg:grid-cols-4'}`}>
                {list.map((s) => (
                  <li key={s} className="flex items-center gap-3 text-[15px] leading-tight font-medium transition-colors hover:text-hot max-sm:gap-2 sm:text-base">
                    <Icon name={s} className="size-7" />{s}
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </section>
  )
}
