'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTheme } from './Theme'
import type { Mounted, SceneKind, SceneOptions } from '@/lib/three/scenes'

type Props<K extends SceneKind> = {
  kind: K
  options: SceneOptions[K]
  value?: string
  onPick?: (id: string) => void
  onHover?: (index: number | null) => void
  className?: string
  children?: ReactNode
}

// Loads a 3D scene when it is close to the screen. `children` shows until then, and stays if 3D isn't available.
export function Scene3D<K extends SceneKind>(props: Props<K>) {
  const { kind, value, className = '', children } = props
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<Mounted | null>(null)
  const latest = useRef(props)
  const [ready, setReady] = useState(false)
  const theme = useTheme()
  const [failed, setFailed] = useState(false)

  useEffect(() => { latest.current = props })
  useEffect(() => {
    const el = canvas.current
    if (!el) return
    let gone = false
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      near.disconnect()
      import('@/lib/three/scenes').then(({ mountScene }) => mountScene(el, kind, {
        ...latest.current.options,
        onPick: (id) => latest.current.onPick?.(id),
        onHover: (index) => latest.current.onHover?.(index),
        still: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      })).then((s) => {
        if (gone) { s.destroy(); return }
        scene.current = s
        if (latest.current.value) s.set(latest.current.value)
        setReady(true)
      }).catch(() => { if (!gone) setFailed(true) })
    }, { rootMargin: '600px' })
    near.observe(el)
    return () => { gone = true; near.disconnect(); scene.current?.destroy(); scene.current = null; setReady(false) }
  }, [kind, theme])
  useEffect(() => { if (value) scene.current?.set(value) }, [value])

  if (failed && !children) return null
  return (
    <div className={`relative ${className}`}>
      {children && <div className={`transition-opacity duration-500 ${ready ? 'opacity-0' : ''}`}>{children}</div>}
      <canvas ref={canvas} aria-hidden="true" className={`stage absolute inset-0 size-full ${ready ? 'on' : ''}`} />
    </div>
  )
}
