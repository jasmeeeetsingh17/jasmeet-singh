import { About } from '@/components/About'
import { Contact } from '@/components/Contact'
import { Education } from '@/components/Education'
import { Experience } from '@/components/Experience'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { Hero } from '@/components/Hero'
import { Projects } from '@/components/Projects'
import { Skills } from '@/components/Skills'

export default function Page() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-accent focus:p-3 focus:text-coal">Skip to content</a>
      <Header />
      <main id="main"><Hero /><Projects /><Experience /><Skills /><Education /><About /><Contact /></main>
      <Footer />
    </>
  )
}
