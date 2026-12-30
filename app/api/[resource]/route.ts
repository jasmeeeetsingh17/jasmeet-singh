import { resources, send, type Resource } from '@/lib/api'

export async function GET(_: Request, { params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params
  if (!Object.hasOwn(resources, resource)) return send({ error: 'Not found', resource, available: Object.keys(resources) }, 404)
  return send(resources[resource as Resource].data)
}
