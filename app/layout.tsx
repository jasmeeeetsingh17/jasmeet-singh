import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@fontsource-variable/archivo/standard.css'
import { themeScript } from '@/components/theme-script'
import './globals.css'

const title = 'Jasmeet Singh, backend and full-stack developer'

export const metadata: Metadata = {
  metadataBase: new URL('https://jasmeet-portfolio-delta.vercel.app'),
  title,
  description: 'Portfolio of Jasmeet Singh, a backend and full-stack developer in Delhi working with Express, PostgreSQL, MongoDB, Next.js and React.',
  alternates: { canonical: '/' },
  openGraph: { title, description: 'Projects, experience and contact details.', type: 'website', url: '/' },
}

export const viewport: Viewport = { themeColor: '#0b0c0f', viewportFit: 'cover' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" data-theme="dark" suppressHydrationWarning>
      {/* Runs before anything is drawn, so a visitor who chose light never sees a dark flash. */}
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>{children}</body>
    </html>
  )
}
