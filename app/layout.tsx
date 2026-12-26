import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '@fontsource-variable/archivo/standard.css'
import './globals.css'

const title = 'Jasmeet Singh, full-stack developer'

export const metadata: Metadata = {
  metadataBase: new URL('https://jasmeet-portfolio-delta.vercel.app'),
  title,
  description: 'Portfolio of Jasmeet Singh, a full-stack developer in Delhi working with React, Next.js, Express and PostgreSQL.',
  alternates: { canonical: '/' },
  openGraph: { title, description: 'Projects, experience and contact details.', type: 'website', url: '/' },
}

export const viewport: Viewport = { themeColor: '#0b0c0f', colorScheme: 'dark', viewportFit: 'cover' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  )
}
