# Jasmeet Singh portfolio

A dark portfolio with a 3D "full stack" hero. React, Vite, Tailwind CSS and Three.js, with no server or API keys.

    npm install
    npm run dev      # local development
    npm run build    # production files in dist/

- Projects, jobs, skills and links: `src/data.js`
- Page layout and headings: `src/App.jsx`
- 3D: the hero is `src/stack.js`; the laptops, database, skill globe and block wave are in `src/scenes.js`
- Colours: top of `src/index.css` (and `ACCENT` in both 3D files)
- Resume and screenshots: `public/`

To deploy, push this folder to GitHub and import it in Vercel. It detects Vite automatically.
