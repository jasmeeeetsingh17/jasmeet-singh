// The site's own public API. It serves the same content the page is built from.
import { certificates, education, experience, me, projects, resume, skills } from './data'

export const site = 'https://jasmeet-portfolio-delta.vercel.app'

export const resources = {
  profile: { about: 'Who I am and how to reach me', data: { ...me, role: 'Backend and full-stack developer', location: 'Delhi, India', openTo: ['Backend', 'Full-stack'], resume: site + resume } },
  projects: { about: 'What I have built, with the tools used', data: projects.map(({ id, name, summary, skills, links }) => ({ id, name, summary, skills, links })) },
  experience: { about: 'My internships', data: experience },
  skills: { about: 'What I work with, by area', data: skills },
  education: { about: 'Degrees, schools and certificates', data: { courses: education.map(({ status, ...e }) => ({ ...e, ...(status && { status: status.join(' ') }) })), certificates: certificates.map(({ name, issuer, skills }) => ({ name, issuer, skills })) } },
}
export type Resource = keyof typeof resources

// Everything there is to call, including the live GitHub numbers.
export const endpoints = [
  ...Object.entries(resources).map(([name, r]) => ({ path: `/api/${name}`, about: r.about })),
  { path: '/api/contributions', about: 'My GitHub activity, day by day' },
]

export function send(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { 'Access-Control-Allow-Origin': '*', 'Cache-Control': status === 200 ? 'public, max-age=60, s-maxage=3600' : 'no-store' },
  })
}
