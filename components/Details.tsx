'use client'

import { useState } from 'react'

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
      <dl className={`gap-x-10 gap-y-5 sm:grid sm:grid-cols-2 ${items.length === 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-3'} ${folds ? (open ? 'grid pt-5 sm:pt-0' : 'hidden') : 'grid'}`}>
        {items.map(([title, text]) => <div key={title}><dt className="font-bold">{title}</dt><dd className="mt-1 text-soft">{text}</dd></div>)}
      </dl>
    </div>
  )
}
