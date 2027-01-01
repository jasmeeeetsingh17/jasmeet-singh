import { projects, type LinkKind } from '@/lib/data'
import { Scene3D } from './Scene3D'
import { Spots } from './Spots'
import { Swipe } from './Swipe'
import { Ext, Out, styles, Tags } from './ui'

const labels: Record<LinkKind, string> = { live: 'Live site', code: 'Code', frontend: 'Frontend', backend: 'Backend' }

export function Projects() {
  return (
    <section id="projects" className={styles.section}>
      <h2 className={styles.h2}>Projects</h2>
      {/* On phones the main projects are swiped through, one card at a time. */}
      <Swipe title="Main projects" count={projects.filter((p) => p.featured).length} className="mt-6">
      <div className="swipe mt-4 max-sm:-mx-5 max-sm:flex max-sm:gap-3 max-sm:overflow-x-auto max-sm:px-5 sm:mt-10 sm:grid sm:grid-cols-1 sm:gap-7 lg:grid-cols-2">
        {projects.filter((p) => p.featured).map((p, i) => (
          // The first project takes the full width; the others share a row.
          <article key={p.id} id={p.id} className={`rise lift overflow-hidden rounded-3xl glass max-sm:flex max-sm:w-[90%] max-sm:shrink-0 max-sm:snap-center max-sm:flex-col max-sm:animate-none! ${i ? '' : 'lg:col-span-2 lg:grid lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center'}`}>
            <Scene3D kind="screen" options={{ image: p.image!.src }}>
              {/* A plain img, because the 3D scene uses this same file and it should only download once. */}
              <img src={p.image!.src} alt={p.image!.alt} width={1360} height={850} loading="lazy" className="h-auto w-full" />
            </Scene3D>
            <div className={`p-5 max-sm:flex max-sm:flex-1 max-sm:flex-col max-sm:pb-2 sm:p-8 ${i ? 'pt-2 sm:pt-2' : 'max-lg:pt-2 lg:py-10 lg:pr-10 lg:pl-4'}`}>
              <h3 className="text-3xl font-extrabold sm:text-4xl">{p.name}</h3>
              <p className="mt-2.5 leading-normal sm:mt-3 sm:text-lg">{p.summary}</p>
              <Tags list={p.skills} cap={p.details && 5} className="mt-4 sm:mt-5" />
              <div className="mt-5 max-sm:mb-5 sm:mt-6 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">{(Object.entries(p.links) as [LinkKind, string][]).map(([k, href], n, all) => <Ext key={k} href={href} className={`${n ? styles.outline : styles.primary} ${!n && all.length % 2 ? 'max-sm:col-span-2' : ''} gap-1.5 px-5 whitespace-nowrap max-sm:px-3`}>{labels[k]}<Out /></Ext>)}</div>
              {p.details && (
                <details className="group border-t max-sm:mt-auto sm:mt-7 border-line">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-semibold [&::-webkit-details-marker]:hidden">Features<span aria-hidden="true" className="text-2xl leading-none text-hot transition-transform group-open:rotate-45">+</span></summary>
                  <dl className="space-y-4 pb-3">{p.details.map(([title, text]) => <div key={title}><dt className="font-semibold">{title}</dt><dd className="text-soft">{text}</dd></div>)}
                    {/* Phones shorten the tags above, so the full list is here. */}
                    <div className="sm:hidden"><dt className="font-semibold">Built with</dt><dd className="text-soft">{p.skills.join(', ')}</dd></div>
                  </dl>
                </details>
              )}
            </div>
          </article>
        ))}
      </div>
      </Swipe>
      <Swipe title="More projects" count={projects.filter((p) => !p.featured).length}><Spots as="ul" className="swipe -mx-5 mt-4 flex gap-4 overflow-x-auto px-5 sm:mx-0 sm:mt-7 sm:grid sm:grid-cols-2 sm:gap-7 sm:overflow-visible sm:px-0 lg:grid-cols-3">
        {projects.filter((p) => !p.featured).map((p) => (
          <li key={p.id} id={p.id} className="spot lift flex w-[82%] shrink-0 snap-center flex-col rounded-3xl p-6 sm:w-auto sm:p-7">
            <h3 className="text-xl">{p.name}</h3>
            <p className="mt-3">{p.summary}</p>
            <Tags list={p.skills} className="mt-5 mb-4" />
            <div className="mt-auto flex gap-6">{(Object.entries(p.links) as [LinkKind, string][]).map(([k, href]) => <Ext key={k} href={href} className="flex min-h-11 items-center gap-1.5 font-semibold hover:text-hot">{labels[k]}<span className="sr-only"> for {p.name}</span><Out /></Ext>)}</div>
          </li>
        ))}
      </Spots></Swipe>
    </section>
  )
}
