import { Contact } from '@/components/Contact'
import { Education } from '@/components/Education'
import { Experience } from '@/components/Experience'
import { Header } from '@/components/Header'
import { Hero } from '@/components/Hero'
import { Live } from '@/components/Live'
import { Projects } from '@/components/Projects'
import { Skills } from '@/components/Skills'

// Rebuild the page in the background at most every 15 minutes, for fresh GitHub data.
export const revalidate = 900

export default function Page() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-hot focus:p-3 focus:text-page">Skip to content</a>
      <Header />
      <main id="main"><Hero /><Projects /><Experience /><Live /><Skills /><Education /><Contact /></main>
      <footer className="wrap flex flex-wrap items-center justify-between gap-x-3 pt-6 pb-[calc(1.5rem+var(--tabs)+env(safe-area-inset-bottom))] text-soft">
        <p>Jasmeet Singh, Delhi, India</p>
        <a href="#top" className="flex min-h-11 items-center underline underline-offset-4 hover:text-ink">Back to top</a>
      </footer>
    </>
  )
}
