'use client'

import { useEffect, useRef, useState } from 'react'
import { useTheme } from './Theme'
import { styles } from './ui'

export function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const theme = useTheme()
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let gone = false
    let stop: (() => void) | undefined
    // The scene loads after the text. If WebGL is missing, the page simply stays without it.
    import('@/lib/three/letters').then(({ mountLetters }) => {
      if (gone || !canvas.current) return
      stop = mountLetters(canvas.current, window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      setReady(true)
    }).catch(() => {})
    return () => { gone = true; stop?.(); setReady(false) }
  }, [theme])
  return (
    <section id="top" className="heat relative -mt-14 flex min-h-[max(100svh,35.5rem)] short:min-h-svh flex-col justify-end overflow-hidden pt-14 pb-(--dock) lg:-mt-16 lg:min-h-svh lg:pt-16 lg:justify-center">
      <canvas key={theme} ref={canvas} aria-hidden="true" className={`stage absolute inset-0 size-full ${ready ? 'on' : ''}`} />
      <div className="wrap pointer-events-none relative pb-6 sm:pb-10 short:pb-4 lg:pb-0">
        <h1 className="text-[clamp(3rem,7.4vw,7.25rem)] max-[21rem]:text-[2.6rem] short:text-5xl leading-[.92]"><span className="enter block">Jasmeet</span> <span className="enter block [--i:1]">Singh</span></h1>
        <p className="enter mt-4 max-w-sm text-xl leading-snug [--i:2] max-[21rem]:mt-3 max-[21rem]:text-base sm:mt-6 short:mt-3 short:text-lg lg:max-w-md"><span className="max-sm:block max-sm:text-[1.0625rem] max-sm:font-semibold max-[21rem]:text-base">Backend and full-stack developer in Delhi.</span> <span className="max-sm:mt-1 max-sm:block max-sm:text-base max-sm:text-balance max-sm:text-soft">I build APIs, databases and the apps on top of them.</span></p>
        <div className="enter pointer-events-auto mt-5 [--i:3] grid grid-cols-2 gap-2.5 max-[21rem]:text-[15px] sm:flex sm:w-fit sm:flex-wrap sm:mt-8 sm:gap-3 short:mt-3">
          <a href="#projects" className={`${styles.primary} max-sm:px-5`}>See projects</a>
          <a href="#contact" className={`${styles.outline} bg-page/30 backdrop-blur-md max-sm:px-5`}>Contact me</a>
        </div>
      </div>
    </section>
  )
}
