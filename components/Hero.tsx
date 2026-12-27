'use client'

import { useEffect, useRef, useState } from 'react'
import { styles } from './ui'

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let gone = false
    let stop: (() => void) | undefined
    // The scene loads after the text. If WebGL is missing, the page simply stays without it.
    import('@/lib/three/blocks').then(({ mountBlocks }) => {
      if (gone || !canvas.current) return
      stop = mountBlocks(canvas.current, window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      setReady(true)
    }).catch(() => {})
    return () => { gone = true; stop?.() }
  }, [])
  return (
    <section id="top" className="heat relative -mt-14 flex min-h-[max(100svh,35.5rem)] short:min-h-svh flex-col justify-end overflow-hidden pt-14 pb-(--tabs) lg:-mt-16 lg:min-h-svh lg:pt-16 lg:justify-center">
      <canvas ref={canvas} aria-hidden="true" className={`stage absolute inset-0 size-full ${ready ? 'on' : ''}`} />
      <div className="wrap pointer-events-none relative pb-6 sm:pb-10 short:pb-4 lg:pb-0">
        <h1 className="text-[clamp(3rem,7.4vw,7.25rem)] short:text-5xl leading-[.92]">Jasmeet<br />Singh</h1>
        <p className="mt-4 max-w-sm text-xl leading-snug sm:mt-6 short:mt-3 short:text-lg lg:max-w-md">Full-stack developer in Delhi. I build every layer of a web app.</p>
        <div className="pointer-events-auto mt-5 flex w-fit flex-wrap gap-2 max-[21rem]:flex-nowrap max-[21rem]:text-[15px] sm:mt-8 sm:gap-3 short:mt-3">
          <a href="#projects" className={`${styles.primary} max-sm:px-5`}>See projects</a>
          <a href="#contact" className={`${styles.outline} max-sm:px-5`}>Contact me</a>
        </div>
      </div>
    </section>
  )
}
