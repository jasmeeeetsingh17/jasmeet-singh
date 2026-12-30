import { endpoints, send, site } from '@/lib/api'

export function GET() {
  return send({ name: 'Jasmeet Singh’s portfolio API', endpoints: endpoints.map((e) => ({ method: 'GET', url: site + e.path, about: e.about })) })
}
