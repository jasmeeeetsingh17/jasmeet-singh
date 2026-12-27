# Jasmeet Singh's portfolio

My portfolio site, built around interactive 3D: a swarm of blocks that builds my initials, a laptop that opens as you scroll, and a city made from my GitHub activity.

**Live site:** https://jasmeet-portfolio-delta.vercel.app

![The first screen on a computer: my name beside the letters JS, built from 3D blocks](docs/desktop.webp)

## What you can do on it

- **Rebuild the blocks.** They start as JS, for Jasmeet Singh and for JavaScript. Pick interface, API or database and they fly apart and become a browser window, code brackets or a database. Move the pointer through them to push them around.
- **Turn the laptops.** They open as you scroll. Drag to spin one, or click it to close the lid.
- **Explore a real database.** Pick a CampusFlow table to see its columns and the tables it links to.
- **Walk through a year of GitHub.** Each block in the city is one day of contributions. Point at one to see its date.
- **Find where I used a skill.** Pick a skill on the globe to list the projects that use it.
- **Flip the certificates.** Drag one to turn it, or click it to see the skills on the back.

## On phones

![Three phone screens: the first screen, the CampusFlow database and the certificates](docs/phone.webp)

The sections sit in a tab bar at the bottom, smaller projects are swiped sideways, and every 3D scene works by touch.

If a visitor has asked their device for less motion, the 3D holds still. If a browser can't show 3D, the project laptops become plain screenshots.

## Built with

| Part | Tool |
| --- | --- |
| Framework | Next.js (App Router) and React |
| Language | TypeScript |
| Styling | Tailwind CSS |
| 3D | Three.js |
| Live data | Public GitHub data, no API keys |
| Hosting | Vercel |

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
git clone https://github.com/jasmeeeetsingh17/jasmeet-singh.git
cd jasmeet-singh
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site while you work on it |
| `npm run build` | Makes the production version |
| `npm run start` | Runs the production version |
| `npm run typecheck` | Checks the types |

## Where things are

| To change | Open |
| --- | --- |
| Projects, jobs, skills, certificates and links | `lib/data.ts` |
| The order of the sections | `app/page.tsx` |
| One section | its file in `components/` |
| Colours and fonts | `app/globals.css` |
| 3D lighting and metals | `lib/three/look.ts` |
| The 3D blocks on the first screen | `lib/three/shapes.ts` for the shapes, `lib/three/blocks.ts` for how they move |
| Every other 3D scene | `lib/three/scenes.ts` |
| The live GitHub data | `lib/live.ts` |
| Resume and project screenshots | `public/` |

The server fetches the GitHub data and refreshes it every 15 to 60 minutes. If GitHub doesn't answer the server, the visitor's browser tries instead.

Every push to `main` updates the live site.

## Contact

[LinkedIn and email are on the site](https://jasmeet-portfolio-delta.vercel.app/#contact).
