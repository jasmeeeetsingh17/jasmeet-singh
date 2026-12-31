import type { Metadata } from 'next'
import Link from 'next/link'
import { Logo } from '@/components/Logo'
import { styles } from '@/components/ui'
import { me } from '@/lib/data'

export const metadata: Metadata = { title: `Page not found | ${me.name}`, alternates: { canonical: null } }

export default function NotFound() {
  return (
    <main className="heat wrap flex min-h-svh flex-col items-start justify-center py-12">
      <Link href="/" className="flex min-h-11 items-center gap-2.5 text-lg font-bold"><Logo />{me.name}</Link>
      <p className="mt-10 text-xl font-semibold text-hot">404</p>
      <h1 className="mt-3 text-5xl sm:text-7xl">Page not found</h1>
      <p className="mt-5 max-w-md text-xl leading-snug">This link is broken or the page has moved. Everything on this site is on the home page.</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/" className={styles.primary}>Go to the home page</Link>
        <Link href="/#projects" className={styles.outline}>See projects</Link>
      </div>
    </main>
  )
}
