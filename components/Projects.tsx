import { projects, type LinkKind, type Shot } from '@/lib/data'
import { Details } from './Details'
import { Scene3D } from './Scene3D'
import { Schema } from './Schema'
import { Ext, styles } from './ui'

const labels: Record<LinkKind, string> = { live: 'Open live site', code: 'View code', frontend: 'Frontend code', backend: 'Backend code' }

// Each project's own 3D scene. The screenshot shows until it is ready, or if 3D isn't available.
const scenes: Record<string, 'planet' | 'cinema'> = { travelsphere: 'planet', 'movie-app': 'cinema' }

function Picture({ id, image }: { id: string; image: Shot }) {
  return (
    <Scene3D kind={scenes[id]} options={{ image: image.src }} className="max-lg:order-1 max-lg:mt-4 lg:-my-6 [mask-image:linear-gradient(#000_84%,transparent)]">
      {/* A plain img, because the 3D scene uses this same file and it should only download once. */}
      <img src={image.src} alt={image.alt} width={1360} height={850} loading="lazy" className="h-auto w-full rounded-2xl border border-line" />
    </Scene3D>
  )
}

export function Projects() {
  return (
    <section id="projects" className="wrap pt-20 lg:pt-36">
      <h2 className={styles.h2}>Projects</h2>
      {projects.filter((p) => p.featured).map((p) => (
        <article key={p.id} id={p.id} className="rise mt-10 border-t border-line pt-8 sm:mt-14 sm:pt-10 lg:mt-20">
          <div className="grid grid-cols-1 gap-x-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-14">
            {/* On phones the picture comes straight after the name. */}
            <div className="max-lg:contents">
              <h3 className="text-3xl sm:text-4xl">{p.name}</h3>
              <p className="mt-4 text-xl leading-snug max-lg:order-2 max-lg:mt-6">{p.summary}</p>
              <p className="mt-3 text-soft max-lg:order-2 lg:mt-4">Built with {p.skills.join(', ')}.</p>
              <div className="mt-5 flex flex-wrap gap-3 max-lg:order-2 lg:mt-6">{(Object.entries(p.links) as [LinkKind, string][]).map(([k, href], n) => <Ext key={k} href={href} className={`${n ? styles.outline : styles.primary} grow whitespace-nowrap max-sm:px-4 sm:grow-0`}>{labels[k]}</Ext>)}</div>
            </div>
            {p.image ? <Picture id={p.id} image={p.image} /> : <Scene3D kind="book" options={{}} className="aspect-[4/3] sm:aspect-[8/5] max-lg:order-1 max-lg:mt-4 lg:-my-6" />}
          </div>
          {p.details && <Details items={p.details} />}
          {p.id === 'campusflow' && (
            <div className="mt-8 sm:mt-12">
              <p className="mb-4 text-soft">Each building is one of the project’s real database tables. Pick one to see its columns and links.</p>
              <Schema />
            </div>
          )}
        </article>
      ))}
      <h3 className="mt-16 text-3xl sm:mt-24">Smaller projects</h3>
      <ul className="swipe -mx-5 mt-6 flex gap-3 overflow-x-auto px-5 sm:mx-0 sm:block sm:border-t sm:border-line sm:px-0">
        {projects.filter((p) => !p.featured).map((p) => (
          <li key={p.id} id={p.id} className="w-[82%] shrink-0 snap-center sm:w-auto">
            <Ext href={p.links.code!} className="group flex h-full flex-col gap-x-10 gap-y-2 rounded-3xl bg-panel p-6 transition-colors sm:grid sm:grid-cols-1 sm:gap-y-1 sm:rounded-none sm:border-b sm:border-line sm:bg-transparent sm:px-0 sm:hover:bg-panel lg:grid-cols-[minmax(0,3fr)_minmax(0,6fr)_minmax(0,4fr)_auto] lg:items-center lg:px-4">
              <span className="text-2xl font-bold group-hover:text-hot">{p.name}</span>
              <span>{p.summary}</span>
              <span className="text-soft">{p.skills.join(', ')}</span>
              <span className="mt-auto pt-2 font-semibold underline underline-offset-4 sm:mt-0 sm:pt-0">Code</span>
            </Ext>
          </li>
        ))}
      </ul>
    </section>
  )
}
