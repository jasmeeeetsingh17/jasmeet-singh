'use client'

import { useEffect, useSyncExternalStore } from 'react'

type Theme = 'dark' | 'light'
const read = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
function watch(changed: () => void) {
  const seen = new MutationObserver(changed)
  seen.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  return () => seen.disconnect()
}
export const useTheme = () => useSyncExternalStore(watch, read, () => 'dark' as Theme)

export function ThemeSwitch() {
  const theme = useTheme()
  const other: Theme = theme === 'dark' ? 'light' : 'dark'
  // The browser's own bars take the page's colour.
  useEffect(() => {
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(document.body).backgroundColor)
  }, [theme])
  function flip() {
    document.documentElement.dataset.theme = other
    try { localStorage.setItem('theme', other) } catch { /* the choice just isn't remembered */ }
  }
  return (
    <button type="button" onClick={flip} aria-label={`Switch to ${other} mode`} title={`Switch to ${other} mode`} className="grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:text-hot">
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5.5 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
        {theme === 'dark' ? <><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></> : <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z" />}
      </svg>
    </button>
  )
}
