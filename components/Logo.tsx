// My initials, drawn like the 3D letters. `app/icon.svg` is the same mark for the browser tab.
export function Logo() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="size-8 shrink-0">
      <rect width="64" height="64" rx="15" className="fill-accent" />
      <g transform="translate(33.05 32) scale(8.2)" className="fill-none stroke-coal" strokeWidth=".98">
        <path d="M-.88-1.8V.475A.85.85 0 0 1-2.58.475" />
        <path d="M2.303-.823A.6625.6625 0 0 0 1.66-1.325H.94A.6625.6625 0 0 0 .94 0H1.66A.6625.6625 0 0 1 1.66 1.325H.94A.6625.6625 0 0 1 .297.823" />
      </g>
    </svg>
  )
}
