import { projects, type LinkKind, type Shot } from '@/lib/data'
import { Details } from './Details'
import { Scene3D } from './Scene3D'
import { Schema } from './Schema'
import { Spots } from './Spots'
import { Chips, Ext, Out, Heading, styles } from './ui'

const labels: Record<LinkKind, string> = { live: 'Open live site', code: 'View code', frontend: 'Frontend code', backend: 'Backend code' }

// Each project's own 3D scene. The screenshot shows until it is ready, or if 3D isn't available.
const scenes: Record<string, 'planet' | 'book' | 'cinema'> = { travelsphere: 'planet', campusflow: 'book', 'movie-app': 'cinema' }

function Picture({ id, image }: { id: string; image: Shot }) {
  return (
    <Scene3D kind={scenes[id]} options={{ image: image.src }} className={id === 'campusflow' ? 'max-sm:aspect-[5/4]' : '[mask-image:linear-gradient(#000_84%,transparent)]'}>
      {/* A plain img, because the 3D scene uses this same file and it should only download once. */}
      <img src={image.src} alt={image.alt} width={1360} height={850} loading="lazy" className="h-auto w-full rounded-2xl border border-line" />
    </Scene3D>
  )
}

export function Projects() {
  return (
    <section id="projects" className={styles.section}>
      <Heading api="/api/projects">Projects</Heading>
      <div className="mt-8 space-y-5 sm:mt-12 sm:space-y-8">
        {projects.filter((p) => p.featured).map((p, i) => (
          <article key={p.id} id={p.id} className="rise rounded-[1.75rem] border border-line bg-panel p-5 sm:rounded-[2.5rem] sm:p-8 lg:p-12">
            {/* The picture changes sides from one project to the next. */}
            <div className={`grid grid-cols-1 items-center gap-6 lg:gap-12 ${i % 2 ? 'lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]' : 'lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'}`}>
              <div className={i % 2 ? 'lg:order-2' : ''}>
                <h3 className="text-4xl font-extrabold [font-stretch:115%] sm:text-5xl">{p.name}</h3>
                <p className="mt-4 text-lg leading-snug sm:text-xl">{p.summary}</p>
                <Chips items={p.skills} className="mt-5" />
                <div className="mt-6 flex flex-wrap gap-3">{(Object.entries(p.links) as [LinkKind, string][]).map(([k, href], n) => <Ext key={k} href={href} className={`${n ? styles.outline : styles.primary} grow gap-2 whitespace-nowrap max-sm:px-4 sm:grow-0`}>{labels[k]}<Out /></Ext>)}</div>
              </div>
              {p.image && <div className="max-lg:order-first"><Picture id={p.id} image={p.image} /></div>}
            </div>
            {p.details && <Details items={p.details} />}
            {p.id === 'campusflow' && (
              <div className="mt-8 sm:mt-10">
                <p className="mb-4 text-soft">Each building is one of the project’s real database tables. Pick one to see its columns and links.</p>
                <Schema />
              </div>
            )}
          </article>
        ))}
      </div>
      <h3 className="mt-14 text-3xl sm:mt-20">Smaller projects</h3>
      <Spots as="ul" className="swipe -mx-5 mt-6 flex gap-3 overflow-x-auto px-5 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-3">
        {projects.filter((p) => !p.featured).map((p) => (
          <li key={p.id} id={p.id} className="spot w-[82%] shrink-0 snap-center rounded-3xl sm:w-auto">
            <Ext href={p.links.code!} className="group flex h-full flex-col p-6 sm:p-8">
              <span className="flex items-start justify-between gap-4 text-2xl font-bold group-hover:text-hot">{p.name}<Out /></span>
              <span className="mt-3 mb-6 text-soft">{p.summary}</span>
              <Chips items={p.skills} className="mt-auto" />
              <span className="sr-only">View code</span>
            </Ext>
          </li>
        ))}
      </Spots>
    </section>
  )
}
