import type { LiveData } from '@/lib/live'
import { me } from '@/lib/data'
import { load } from '@/lib/live'
import { Repos } from './Repos'
import { Ext, Out, styles } from './ui'
import { Year } from './Year'

export async function Live({ year }: { year: LiveData['year'] | null }) {
  const repos = await load('repos', { next: { revalidate: 900 } })
  return (
    <section id="live" className={styles.section}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
        <h2 className={styles.h2}>Live from GitHub</h2>
        <Ext href={me.github} className={`${styles.outline} gap-2`}>See my profile<Out /></Ext>
      </div>
      <Year fromServer={year} />
      <Repos fromServer={repos} />
    </section>
  )
}
