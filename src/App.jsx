import { useEffect, useRef, useState } from 'react'
import { me, resume, projects, experience, skills, education, certificates, tables } from './data.js'
import { ago, longDate, useDelhiTime, useLive } from './live.js'

const nav = [['Projects', '#projects'], ['Experience', '#experience'], ['Live', '#live'], ['Skills', '#skills'], ['Education', '#education'], ['Contact', '#contact']]
const btn = 'inline-flex min-h-12 items-center justify-center rounded-full px-6 font-semibold transition-colors'
const primary = `${btn} bg-hot text-page hover:bg-ink`
const outline = `${btn} border border-soft/60 hover:border-ink hover:bg-ink hover:text-page`
const h2 = 'text-4xl sm:text-6xl'
const labels = { live: 'Open live site', code: 'View code', frontend: 'Frontend code', backend: 'Backend code' }
const allSkills = Object.values(skills).flat()
const usable = allSkills.filter((s) => projects.some((p) => p.skills.includes(s)))
const layers = ['Interface', 'API', 'Database']

function Ext({ href, className = '', children }) {
  return <a href={href} target="_blank" rel="noreferrer" className={className}>{children}</a>
}

function Header() {
  const [open, setOpen] = useState(false)
  const links = nav.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)} className="flex min-h-11 items-center font-medium hover:text-hot">{label}</a>)
  return (
    <header className={`sticky top-0 z-20 ${open ? 'bg-page' : 'bg-page/85 backdrop-blur-md'}`}>
      <div className="wrap flex h-16 items-center justify-between">
        <a href="#top" className="flex min-h-11 items-center text-lg font-bold">Jasmeet Singh</a>
        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">{links}<a href={resume} download className={`${outline} min-h-11 px-5`}>Resume</a></nav>
        <button type="button" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(!open)} className="min-h-11 rounded-full border border-soft/60 px-5 font-semibold lg:hidden">{open ? 'Close' : 'Menu'}</button>
      </div>
      {open && <nav id="mobile-nav" aria-label="Mobile" className="wrap grid border-b border-line pb-5 text-xl lg:hidden">{links}<a href={resume} download className="flex min-h-11 items-center font-medium hover:text-hot">Resume</a></nav>}
    </header>
  )
}

function Hero() {
  const canvas = useRef(null)
  const tags = useRef([])
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let stop
    let gone = false
    // The scene loads after the text. If WebGL is missing, the page simply stays without it.
    import('./stack.js').then(({ mountStack }) => {
      if (gone) return
      stop = mountStack(canvas.current, {
        image: './shots/travelsphere.webp', labels: tags.current,
        still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      })
      setReady(true)
    }).catch(() => {})
    return () => { gone = true; stop?.() }
  }, [])
  return (
    <section id="top" className="heat relative -mt-16 flex min-h-svh flex-col justify-end overflow-hidden pt-16 lg:justify-center">
      <canvas ref={canvas} aria-hidden="true" className={`stage absolute inset-0 size-full ${ready ? 'on' : ''}`} />
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 hidden transition-opacity duration-700 xl:block ${ready ? '' : 'opacity-0'}`}>
        {layers.map((k, i) => (
          <p key={k} ref={(el) => { tags.current[i] = el }} className="absolute top-0 left-0 w-max font-semibold">{k}</p>
        ))}
      </div>
      <div className="wrap pointer-events-none relative pb-10 lg:pb-0">
        <h1 className="text-[clamp(3rem,7.4vw,7.25rem)] leading-[.92]">Jasmeet<br />Singh</h1>
        <p className="mt-6 max-w-sm text-xl leading-snug lg:max-w-md">Full-stack developer in Delhi. I build every layer of a web app.</p>
        <div className="pointer-events-auto mt-8 flex w-fit flex-wrap gap-3">
          <a href="#projects" className={primary}>See projects</a>
          <a href="#contact" className={outline}>Contact me</a>
        </div>
      </div>
    </section>
  )
}

// Loads a 3D scene when it is close to the screen. `children` shows until then, and stays if 3D isn't available.
function Scene3D({ kind, options, value, className = '', children }) {
  const canvas = useRef(null)
  const scene = useRef(null)
  const latest = useRef({ options, value })
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => { latest.current = { options, value } })
  useEffect(() => {
    let gone = false
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      near.disconnect()
      import('./scenes.js').then(({ mountScene }) => mountScene(canvas.current, kind, {
        ...latest.current.options,
        onPick: (id) => latest.current.options.onPick?.(id),
        onHover: (id) => latest.current.options.onHover?.(id),
        still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      })).then((s) => {
        if (gone) { s.destroy(); return }
        scene.current = s
        if (latest.current.value) s.set(latest.current.value)
        setReady(true)
      }).catch(() => { if (!gone) setFailed(true) })
    }, { rootMargin: '600px' })
    near.observe(canvas.current)
    return () => { gone = true; near.disconnect(); scene.current?.destroy(); scene.current = null }
  }, [kind])
  useEffect(() => { if (value) scene.current?.set(value) }, [value])
  if (failed && !children) return null
  return (
    <div className={`relative ${className}`}>
      {children && <div className={`transition-opacity duration-500 ${ready ? 'opacity-0' : ''}`}>{children}</div>}
      <canvas ref={canvas} aria-hidden="true" className={`stage absolute inset-0 size-full ${ready ? 'on' : ''}`} />
    </div>
  )
}

function Laptop({ image, turn }) {
  return (
    <Scene3D kind="laptop" options={{ image: image.src, turn }} className="lg:-my-6">
      <img src={image.src} alt={image.alt} width="1360" height="850" loading="lazy" className="h-auto w-full rounded-2xl border border-line" />
    </Scene3D>
  )
}

// Leans a card toward the pointer. Its children sit at different depths.
function Tilt({ className = '', children }) {
  function move(e) {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    const card = e.currentTarget.firstChild.style
    card.setProperty('--ry', `${(x - 0.5) * 14}deg`)
    card.setProperty('--rx', `${(0.5 - y) * 12}deg`)
    card.setProperty('--x', `${x * 100}%`)
    card.setProperty('--y', `${y * 100}%`)
  }
  return <div className="tilt h-full" onPointerMove={move}><div className={`tilt-card h-full ${className}`}>{children}</div></div>
}

function Schema() {
  const [active, setActive] = useState('classes')
  const t = tables.find((x) => x.name === active)
  const usedBy = tables.filter((x) => x.links.includes(active)).map((x) => x.name)
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-page">
    <Scene3D kind="database" value={active} options={{ tables, onPick: setActive }} className="h-56 border-b border-line sm:h-80" />
    <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div role="group" aria-label="Database tables" className="flex flex-wrap gap-2 p-4 sm:flex-col sm:p-6">
        {tables.map(({ name }) => {
          const related = t.links.includes(name) || usedBy.includes(name)
          return (
            <button key={name} type="button" aria-pressed={name === active} onClick={() => setActive(name)}
              className={`flex min-h-11 items-center justify-between gap-3 rounded-md border px-4 text-left text-[15px] transition-colors ${name === active ? 'border-hot bg-hot text-page' : related ? 'border-hot hover:bg-panel' : 'border-line hover:bg-panel'}`}>
              {name}
              {related && <span className="font-sans text-[13px]">linked</span>}
            </button>
          )
        })}
      </div>
      <div className="min-h-[26rem] border-t border-line bg-panel p-5 sm:border-t-0 sm:border-l sm:p-6" aria-live="polite">
        <h3 className="text-xl">{t.name}</h3>
        <p className="mt-2 text-soft">{t.note}</p>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {t.columns.map((c) => (
            <li key={c} className="flex justify-between py-1.5 text-[15px]">
              <span>{c}</span>
              <span className="text-soft">{c === 'id' ? 'primary key' : c.endsWith('_id') ? 'foreign key' : ''}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
    </div>
  )
}

function Projects() {
  return (
    <section id="projects" className="wrap pt-24 lg:pt-36">
      <h2 className={h2}>Projects</h2>
      {projects.filter((p) => p.featured).map((p, i) => (
        <article key={p.id} id={p.id} className="rise mt-14 border-t border-line pt-10 lg:mt-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-14">
            <div>
              <h3 className="text-3xl sm:text-4xl">{p.name}</h3>
              <p className="mt-4 text-xl leading-snug">{p.summary}</p>
              <p className="mt-4 text-soft">Built with {p.skills.join(', ')}.</p>
              <div className="mt-6 flex flex-wrap gap-3">{Object.entries(p.links).map(([k, href], n) => <Ext key={k} href={href} className={n ? outline : primary}>{labels[k]}</Ext>)}</div>
            </div>
            {p.image ? <Laptop image={p.image} turn={i ? 0.35 : -0.35} /> : <div><Schema /><p className="mt-3 text-soft">The project’s real database tables. Pick one, in the drawing or the list, to see its columns and links.</p></div>}
          </div>
          <dl className={`mt-10 grid grid-cols-1 gap-x-10 gap-y-6 sm:grid-cols-2 ${p.details.length === 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-3'}`}>
            {p.details.map(([k, v]) => <div key={k}><dt className="font-bold">{k}</dt><dd className="mt-1 text-soft">{v}</dd></div>)}
          </dl>
        </article>
      ))}
      <h3 className="mt-24 text-3xl">Smaller projects</h3>
      <ul className="mt-6 border-t border-line">
        {projects.filter((p) => !p.featured).map((p) => (
          <li key={p.id} id={p.id}>
            <Ext href={p.links.code} className="group grid grid-cols-1 gap-x-10 gap-y-1 border-b border-line py-6 transition-colors hover:bg-panel lg:grid-cols-[minmax(0,3fr)_minmax(0,6fr)_minmax(0,4fr)_auto] lg:items-center lg:px-4">
              <span className="text-2xl font-bold group-hover:text-hot">{p.name}</span>
              <span>{p.summary}</span>
              <span className="text-soft">{p.skills.join(', ')}</span>
              <span className="font-semibold underline underline-offset-4">Code</span>
            </Ext>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Experience() {
  return (
    <section id="experience" className="wrap pt-28 lg:pt-40">
      <h2 className={h2}>Experience</h2>
      <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {experience.map((j) => (
          <article key={j.id} className="rise">
            <Tilt className="rounded-3xl bg-panel p-7 sm:p-10">
              <h3 className="text-3xl [--z:60px]">{j.org}</h3>
              <p className="mt-2 text-lg [--z:42px]">{j.role}</p>
              <p className="text-soft [--z:42px]">{j.dates}</p>
              <ul className="mt-6 list-disc space-y-2 pl-5 [--z:22px] marker:text-hot">{j.points.map((x) => <li key={x}>{x}</li>)}</ul>
            </Tilt>
          </article>
        ))}
      </div>
    </section>
  )
}

function Year() {
  const year = useLive('year')
  const [day, setDay] = useState(null)
  if (year === null || (year && !year.days.length)) return null
  const d = year && day !== null ? year.days[day] : null
  return (
    <div className="mt-10 overflow-hidden rounded-3xl bg-panel">
      <p className="px-7 pt-7 text-xl sm:px-10 sm:pt-10">
        <span className="block text-6xl font-extrabold [font-stretch:125%] sm:text-8xl">{year ? year.total : '…'}</span>
        contributions on GitHub in the last year
      </p>
      <div className="h-64 sm:h-96">{year && <Scene3D kind="city" options={{ days: year.days, onHover: setDay }} className="h-full" />}</div>
      <p className="min-h-14 px-7 pb-7 text-soft sm:px-10">
        {d ? <><span className="font-semibold text-ink">{longDate(d.date)}:</span> {d.count === 0 ? 'no contributions' : `${d.count} ${d.count === 1 ? 'contribution' : 'contributions'}`}</> : <><span className="md:hidden">These are the latest months. </span>Each block is one day. Point at one or tap it to see the date.</>}
      </p>
    </div>
  )
}

function Down() {
  return <p className="mt-4 text-soft">GitHub isn’t answering right now. <Ext href={me.github} className="font-semibold text-ink underline underline-offset-4">See my profile</Ext></p>
}

function Waiting() {
  return <p className="mt-4 text-soft">Loading…</p>
}

function Delhi() {
  const time = useDelhiTime()
  const weather = useLive('weather')
  return (
    <div>
      <h3 className="text-2xl">Delhi, now</h3>
      <p className="mt-4 text-4xl font-extrabold tabular-nums [font-stretch:112%]">{time}</p>
      {weather && <p className="mt-2 text-xl">{weather.degrees}°C, {weather.sky.toLowerCase()}</p>}
      {weather && <p className="mt-2 text-[15px] text-soft">Weather by <Ext href="https://open-meteo.com/" className="underline underline-offset-4">Open-Meteo</Ext></p>}
    </div>
  )
}

function Live() {
  const repos = useLive('repos')
  const most = repos?.languages[0]?.[1] ?? 1
  return (
    <section id="live" className="wrap pt-28 lg:pt-40">
      <h2 className={h2}>Live from GitHub</h2>
      <Year />
      <div className="mt-12 grid grid-cols-1 gap-12 md:grid-cols-2 xl:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)]">
        <div>
          <h3 className="text-2xl">Latest pushes</h3>
          {repos === undefined && <Waiting />}
          {repos === null && <Down />}
          {repos && (
            <ul className="mt-4 border-t border-line">
              {repos.latest.map((r) => (
                <li key={r.name} className="flex flex-wrap items-center justify-between gap-x-6 border-b border-line py-2">
                  <Ext href={r.url} className="flex min-h-11 items-center font-semibold break-all underline underline-offset-4 hover:text-hot">{r.name}</Ext>
                  <span className="text-soft">{ago(r.pushed)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h3 className="text-2xl">Main languages</h3>
          {repos === undefined && <Waiting />}
          {repos === null && <Down />}
          {repos && (
            <ul className="mt-5 space-y-4">
              {repos.languages.map(([name, n]) => (
                <li key={name}>
                  <p className="flex justify-between gap-4"><span className="font-semibold">{name}</span><span className="text-soft">{n} {n === 1 ? 'repo' : 'repos'}</span></p>
                  <div className="mt-1.5 h-2.5 rounded-full bg-panel"><div className="h-full rounded-full bg-hot" style={{ width: `${(n / most) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Delhi />
      </div>
    </section>
  )
}

function Skills() {
  const [skill, setSkill] = useState('React.js')
  const uses = projects.filter((p) => p.skills.includes(skill))
  return (
    <section id="skills" className="wrap pt-28 lg:pt-40">
      <h2 className={h2}>Skills</h2>
      <p className="mt-5 text-lg text-soft">Spin the globe, or pick a bright skill to see where I used it.</p>
      <div className="mt-8 flex flex-col gap-10 xl:flex-row xl:items-center">
      <Scene3D kind="globe" value={skill} options={{ skills: allSkills, usable, onPick: setSkill }} className="mx-auto aspect-square w-full max-w-[36rem] xl:w-[46%]" />
      <div className="flex-1">
      <dl className="border-t border-line">
        {Object.entries(skills).map(([k, list]) => (
          <div key={k} className="grid grid-cols-1 gap-x-10 gap-y-3 border-b border-line py-5 md:grid-cols-[9rem_minmax(0,1fr)] md:items-center">
            <dt className="text-xl font-bold capitalize">{k}</dt>
            <dd className="flex flex-wrap gap-2">
              {list.map((s) => usable.includes(s)
                ? <button key={s} type="button" aria-pressed={s === skill} onClick={() => setSkill(s)} className={`min-h-11 rounded-full border px-4 transition-colors ${s === skill ? 'border-hot bg-hot font-semibold text-page' : 'border-soft/60 hover:border-ink'}`}>{s}</button>
                : <span key={s} className="flex min-h-11 items-center px-3 text-soft">{s}</span>)}
            </dd>
          </div>
        ))}
      </dl>
      <p aria-live="polite" className="mt-6 min-h-16 text-xl">I used {skill} in {uses.map((p, i) => <span key={p.id}>{i > 0 && (i === uses.length - 1 ? ' and ' : ', ')}<a href={`#${p.id}`} className="font-semibold underline underline-offset-4 hover:text-hot">{p.name}</a></span>)}.</p>
      </div>
      </div>
    </section>
  )
}

function Education() {
  return (
    <section id="education" className="wrap pt-28 lg:pt-40">
      <h2 className={h2}>Education</h2>
      <ul className="mt-12 border-t border-line">
        {education.map((e) => (
          <li key={e.id} className={`flex justify-between border-b border-line py-6 ${e.score ? 'items-center gap-6' : 'flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6'}`}>
            <div><h3 className="text-xl sm:text-2xl">{e.name}</h3><p className="mt-1 text-soft">{e.place}</p><p className="text-soft">{e.dates}</p>{e.note && <p className="mt-3 max-w-2xl">{e.note}</p>}</div>
            {e.score
              ? <p className="shrink-0 text-right leading-none"><span className="block text-4xl font-extrabold sm:text-6xl">{e.score}</span><span className="mt-1 block text-soft">CGPA</span></p>
              : <p className="shrink-0 rounded-full bg-hot px-4 py-2 font-semibold text-page">Studying now</p>}
          </li>
        ))}
      </ul>
      <h3 className="mt-10 text-xl">Certifications</h3>
      <ul className="mt-3 space-y-1">{certificates.map((c) => <li key={c}>{c}</li>)}</ul>
    </section>
  )
}

function Contact() {
  const [copied, setCopied] = useState('')
  const [form, setForm] = useState({ name: '', message: '' })
  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function copy() {
    try {
      await navigator.clipboard.writeText(me.email)
      setCopied('Email copied')
    } catch {
      setCopied('Copy failed. Select the address above instead.')
    }
    setTimeout(() => setCopied(''), 3000)
  }

  // No server needed: this opens the visitor's email app with the message filled in.
  function submit(e) {
    e.preventDefault()
    const subject = encodeURIComponent(`Portfolio message from ${form.name.trim()}`)
    window.location.href = `mailto:${me.email}?subject=${subject}&body=${encodeURIComponent(form.message.trim())}`
  }

  const dark = `${btn} bg-page text-ink hover:bg-ink hover:text-page`
  const line = `${btn} border-2 border-page hover:bg-page hover:text-ink`
  const field = 'mt-2 block w-full rounded-xl border-2 border-page bg-transparent px-4 py-3 text-lg text-page focus-visible:outline-page'
  return (
    <section id="contact" className="mt-20 text-page lg:mt-28">
      <Scene3D kind="wave" options={{}} className="h-52 sm:h-72" />
      <div className="bg-hot"><div className="wrap grid grid-cols-1 gap-14 py-20 lg:grid-cols-2 lg:py-28">
        <div>
          <h2 className="text-5xl sm:text-7xl">Let’s build something</h2>
          <p className="mt-6 text-xl font-medium">I’m looking for backend and full-stack roles.</p>
          <p className="mt-6 text-lg font-bold break-words sm:text-2xl">{me.email}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={copy} className={`${line} focus-visible:outline-page`}>Copy email</button>
            <Ext href={me.linkedin} className={`${line} focus-visible:outline-page`}>LinkedIn</Ext>
            <Ext href={me.github} className={`${line} focus-visible:outline-page`}>GitHub</Ext>
          </div>
          <p role="status" className="mt-3 min-h-7 font-semibold">{copied}</p>
        </div>
        <form onSubmit={submit}>
          <label htmlFor="name" className="font-bold">Your name</label>
          <input id="name" name="name" autoComplete="name" required pattern=".*\S.*" value={form.name} onChange={set} className={field} />
          <label htmlFor="message" className="mt-5 block font-bold">Message</label>
          <textarea id="message" name="message" rows="5" required value={form.message} onChange={set} className={field} />
          <button className={`${dark} mt-6 focus-visible:outline-page`}>Write email</button>
          <p className="mt-3 font-medium">This opens your email app with the message ready to send.</p>
        </form>
      </div></div>
    </section>
  )
}

export default function App() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-hot focus:p-3 focus:text-page">Skip to content</a>
      <Header />
      <main id="main"><Hero /><Projects /><Experience /><Live /><Skills /><Education /><Contact /></main>
      <footer className="wrap flex flex-wrap items-center justify-between gap-3 py-6 text-soft"><p>Jasmeet Singh, Delhi, India</p><a href="#top" className="flex min-h-11 items-center underline underline-offset-4 hover:text-ink">Back to top</a></footer>
    </>
  )
}
