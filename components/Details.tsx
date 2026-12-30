'use client'

import { useState } from 'react'
import { Spots } from './Spots'

// A project's features. On phones they stay folded until asked for.
export function Details({ items }: { items: [title: string, text: string][] }) {
  const [open, setOpen] = useState(false)
  const folds = items.length > 1
  return (
    <div className="mt-6 sm:mt-10">
      {folds && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-12 w-full items-center justify-between border-y border-line font-semibold sm:hidden">
          {open ? 'Hide features' : `See ${items.length} features`}<span aria-hidden="true" className="text-2xl leading-none text-hot">{open ? '−' : '+'}</span>
        </button>
      )}
      <Spots as="dl" className={`gap-3 sm:grid sm:gap-4 ${folds ? `sm:grid-cols-2 ${items.length === 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-3'}` : ''} ${folds ? (open ? 'grid pt-4 sm:pt-0' : 'hidden') : 'grid'}`}>
        {items.map(([title, text]) => <div key={title} className="spot rounded-2xl p-5 [--fill:var(--color-page)] sm:p-6"><dt className="text-lg font-bold">{title}</dt><dd className="mt-2 text-soft">{text}</dd></div>)}
      </Spots>
    </div>
  )
}
