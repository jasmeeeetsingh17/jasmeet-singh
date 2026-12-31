import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@fontsource-variable/archivo/standard.css'
import { me, site } from '@/lib/data'
import { themeScript } from '@/components/theme-script'
import './globals.css'

const title = 'Jasmeet Singh'
const headline = 'Jasmeet Singh, backend and full-stack developer'
const summary = 'I build APIs, databases and the apps on top of them. See my projects, experience and skills.'

// Tells search engines who the site is about.
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: me.name,
  url: site,
  jobTitle: 'Backend and full-stack developer',
  address: { '@type': 'PostalAddress', addressLocality: 'Delhi', addressCountry: 'IN' },
  sameAs: [me.github, me.linkedin],
}

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title,
  description: 'Portfolio of Jasmeet Singh, a backend and full-stack developer in Delhi working with Express, PostgreSQL, MongoDB, Next.js and React.',
  alternates: { canonical: '/' },
  // The picture for shared links is `opengraph-image.png` in this folder.
  openGraph: { title: headline, description: summary, siteName: me.name, type: 'website', url: '/' },
  twitter: { card: 'summary_large_image', title: headline, description: summary },
}

export const viewport: Viewport = { themeColor: '#0b0c0f', viewportFit: 'cover' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" data-theme="dark" suppressHydrationWarning>
      {/* Runs before anything is drawn, so a visitor who chose light never sees a dark flash. */}
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
        {children}
      </body>
    </html>
  )
}
