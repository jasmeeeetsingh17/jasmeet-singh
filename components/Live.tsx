import { load } from '@/lib/live'
import { Repos } from './Repos'
import { styles } from './ui'
import { Year } from './Year'

export async function Live() {
  const [year, repos] = await Promise.all([
    load('year', { next: { revalidate: 3600 } }),
    load('repos', { next: { revalidate: 900 } }),
  ])
  return (
    <section id="live" className={styles.section}>
      <h2 className={styles.h2}>Live from GitHub</h2>
      <Year fromServer={year} />
      <Repos fromServer={repos} />
    </section>
  )
}
