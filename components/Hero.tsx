'use client'

import { useEffect, useRef, useState } from 'react'
import { styles } from './ui'

const layers = [
  { name: 'Interface', word: 'interface', uses: 'React.js, Next.js and Tailwind CSS' },
  { name: 'API', word: 'API', uses: 'Node.js, Express.js and REST APIs' },
  { name: 'Database', word: 'database', uses: 'PostgreSQL, MongoDB and MySQL' },
]

type Stack = { select: (layer: number) => void; destroy: () => void }

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const tags = useRef<(HTMLElement | null)[]>([])
  const stack = useRef<Stack | null>(null)
  const [ready, setReady] = useState(false)
  const [active, setActive] = useState(-1)
  useEffect(() => {
    let gone = false
    // The scene loads after the text. If WebGL is missing, the page simply stays without it.
    import('@/lib/three/stack').then(({ mountStack }) => {
      if (gone || !canvas.current) return
      stack.current = mountStack(canvas.current, {
        image: '/shots/travelsphere.webp', labels: tags.current,
        onPick: setActive,
        still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      })
      setReady(true)
    }).catch(() => {})
    return () => { gone = true; stack.current?.destroy(); stack.current = null }
  }, [])
  useEffect(() => { stack.current?.select(active) }, [active, ready])
  return (
    <section id="top" className="heat relative -mt-14 flex min-h-[max(100svh,35.5rem)] short:min-h-svh flex-col justify-end overflow-hidden pt-14 pb-(--tabs) lg:-mt-16 lg:min-h-svh lg:pt-16 lg:justify-center">
      <canvas ref={canvas} aria-hidden="true" className={`stage absolute inset-0 size-full ${ready ? 'on' : ''}`} />
      <div aria-hidden="true" className={`pointer-events-none absolute inset-0 hidden transition-opacity duration-700 xl:block ${ready ? '' : 'opacity-0'}`}>
        {layers.map(({ name }, i) => (
          <p key={name} ref={(el) => { tags.current[i] = el }} className="absolute top-0 left-0 w-max font-semibold"><span className={`transition-colors ${i === active ? 'text-hot' : ''}`}>{name}</span></p>
        ))}
      </div>
      <div className="wrap pointer-events-none relative pb-6 sm:pb-10 short:pb-4 lg:pb-0">
        <h1 className="text-[clamp(3rem,7.4vw,7.25rem)] short:text-5xl leading-[.92]">Jasmeet<br />Singh</h1>
        <p className="pointer-events-auto mt-4 max-w-sm text-xl leading-snug sm:mt-6 short:mt-3 short:text-lg lg:max-w-md">
          Full-stack developer in Delhi. I build every layer of a web app:{' '}
          {layers.map(({ word }, i) => (
            <span key={word}>
              {i === 1 ? ', ' : i === 2 ? ' and ' : ''}
              <button type="button" aria-pressed={i === active} onClick={() => setActive(i === active ? -1 : i)} className={`-my-2 py-2 font-semibold underline decoration-hot decoration-2 underline-offset-4 transition-colors hover:text-hot ${i === active ? 'text-hot' : ''}`}>{word}</button>
            </span>
          ))}.
        </p>
        <p aria-live="polite" className="mt-2 min-h-6 text-[15px] text-soft sm:text-base short:mt-1">{active < 0 ? 'Pick a layer to see what I build it with.' : `${layers[active].name}: ${layers[active].uses}.`}</p>
        <div className="pointer-events-auto mt-5 flex w-fit flex-wrap gap-2 max-[21rem]:flex-nowrap max-[21rem]:text-[15px] sm:mt-8 sm:gap-3 short:mt-3">
          <a href="#projects" className={`${styles.primary} max-sm:px-5`}>See projects</a>
          <a href="#contact" className={`${styles.outline} max-sm:px-5`}>Contact me</a>
        </div>
      </div>
    </section>
  )
}
