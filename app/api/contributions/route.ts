import { contributions } from '@/lib/contributions'

export const dynamic = 'force-dynamic'

// The page asks this for the newest numbers. Vercel keeps each answer for five minutes.
export async function GET() {
  const year = await contributions({ cache: 'no-store' })
  if (!year) return Response.json(null, { status: 503 })
  return Response.json(year, { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=300' } })
}
