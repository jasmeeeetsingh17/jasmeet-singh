import { lines, logos } from '@/lib/icons'

// A logo or a line icon, in the colour of the text around it.
export function Icon({ name, className = 'size-5' }: { name: string; className?: string }) {
  const logo = logos[name]
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${logo ? 'fill-current' : 'fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]'} ${className}`}>
      <path d={logo ?? lines[name]} />
    </svg>
  )
}
