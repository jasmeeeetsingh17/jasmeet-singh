// All site content lives here. Edit this file to update the portfolio.
export type LinkKind = 'live' | 'code' | 'frontend' | 'backend'
export type Shot = { src: string; alt: string }
export type Project = {
  id: string
  name: string
  featured?: boolean
  summary: string
  details?: [title: string, text: string][]
  skills: string[]
  links: Partial<Record<LinkKind, string>>
  image?: Shot
}
export type Job = { id: string; role: string; org: string; dates: string; points: string[] }
export type Course = { id: string; name: string; place: string; dates: string; score?: string; status?: [string, string] }
export type Certificate = { id: string; name: string; issuer: string; skills: string[]; mark: string }


const gh = 'https://github.com/jasmeeeetsingh17'

// The site's own address, used for sharing and search.
export const site = 'https://jasmeet-portfolio-delta.vercel.app'

export const me = {
  name: 'Jasmeet Singh',
  email: 'jasmeetsingh1710@gmail.com',
  github: gh,
  linkedin: 'https://www.linkedin.com/in/jasmeetsingh-dev/',
}

export const resume = '/Jasmeet-Singh-Resume.pdf'

// Featured projects get a large panel; the rest are listed together.
export const projects: Project[] = [
  {
    id: 'campusflow', name: 'CampusFlow', featured: true,
    summary: 'A classroom management platform that simplifies administration and helps teachers and students stay in touch.',
    details: [
      ['Roles', 'Sign-in with separate student, teacher and admin roles.'],
      ['Management', 'Screens for departments, subjects, classes and enrolments.'],
      ['Invite codes', 'Students join a class with its unique invite code.'],
    ],
    skills: ['React.js', 'Express.js', 'PostgreSQL', 'TypeScript', 'Tailwind CSS', 'REST APIs', 'Refine', 'Drizzle ORM', 'Better Auth'],
    links: { live: 'https://campusflow-delta-kohl.vercel.app', frontend: `${gh}/CampusFlow-FrontEnd-Final`, backend: `${gh}/CampusFlow-BackEnd-Final` },
    image: { src: '/shots/campusflow.webp', alt: 'CampusFlow sign-in page with the line Your campus, organized' },
  },
  {
    id: 'travelsphere', name: 'TravelSphere', featured: true,
    summary: 'A travel site for India with an AI trip planner, booking requests and a full admin panel.',
    details: [
      ['Trip search', 'Filter by state, group, budget and length, then open a day-by-day itinerary.'],
      ['AI suggestions', 'Visitors answer a few questions and Google Gemini picks trips from the catalogue. Without an API key, built-in matching takes over.'],
      ['Admin panel', 'Google sign-in, trip and user management, booking approvals and analytics charts.'],
      ['Server-side checks', 'Admin actions run on the server, which confirms the session and role first. Public forms are rate limited.'],
    ],
    skills: ['React.js', 'TypeScript', 'Tailwind CSS', 'React Router', 'Appwrite', 'Gemini', 'Docker'],
    links: { live: 'https://travel-sphere-alpha.vercel.app', code: `${gh}/TravelSphere` },
    image: { src: '/shots/travelsphere.webp', alt: 'TravelSphere trip search page with filters and trips to Rajasthan, Kerala, Goa and Kashmir' },
  },
  {
    id: 'studymate', name: 'StudyMate', featured: true,
    summary: 'A study planner that puts classes, coursework and exams on one calendar and helps fit the work into the week.',
    details: [
      ['Week planner', 'Drag a task into a free gap between classes, move it, or pull its edge to change the length.'],
      ['Quick add', 'Type “physics lab report friday 90m” and the course, due date and length are filled in.'],
      ['Focus and insights', 'A full-screen timer logs study time against a task, with totals by course, day or week.'],
      ['Accounts and demo', 'Passwords are hashed with scrypt and logins are rate limited. One click opens a sample account.'],
    ],
    skills: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Drizzle ORM', 'SQLite', 'TanStack Query', 'Zod', 'Vitest'],
    links: { live: 'https://study-mate-rho-indol.vercel.app', code: `${gh}/StudyMate` },
    image: { src: '/shots/studymate.webp', alt: 'StudyMate week view with classes and planned tasks on a calendar, beside a list of tasks to schedule' },
  },
  {
    id: 'rest-api', name: 'REST API',
    summary: 'User, blog and category endpoints with MongoDB models and hashed passwords.',
    skills: ['Next.js', 'MongoDB', 'JavaScript', 'REST APIs', 'Mongoose', 'bcrypt'], links: { code: `${gh}/REST_API` },
  },
  {
    id: 'yelpcamp', name: 'YelpCamp',
    summary: 'A campground listing app with full create, edit and delete, plus server-side validation.',
    skills: ['Express.js', 'MongoDB', 'JavaScript', 'Bootstrap', 'EJS', 'Joi'], links: { code: `${gh}/YelpCamp` },
  },
  {
    id: 'movie-app', name: 'Movie App',
    summary: 'Search for a film or browse popular titles from The Movie Database.',
    skills: ['React.js', 'JavaScript', 'Tailwind CSS', 'Vite', 'TMDB API'],
    links: { live: 'https://movie-app-gules-six.vercel.app', code: `${gh}/Movie_APP` },
  },
]

export const experience: Job[] = [
  {
    id: 'svayam', role: 'IT Intern', org: 'Svayam Incarnation', dates: 'Sept to Dec 2025',
    points: [
      'Developed responsive interfaces with React.js, Next.js and Tailwind CSS.',
      'Integrated MongoDB with Next.js applications for database-driven features.',
      'Worked with the team across frontend, backend and database integration.',
      'Built reusable UI components that made the code easier to maintain.',
    ],
  },
  {
    id: 'aicte', role: 'Front End Intern', org: 'AICTE', dates: 'Aug to Sept 2025',
    points: [
      'Developed reusable, interactive UI components in React.js.',
      'Used Hooks, props and state management to build responsive web applications.',
    ],
  },
]

export const skills: Record<string, string[]> = {
  backend: ['Node.js', 'Express.js', 'Next.js', 'PHP', 'REST APIs'],
  frontend: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React.js', 'Tailwind CSS', 'Bootstrap'],
  databases: ['PostgreSQL', 'MySQL', 'MongoDB'],
  languages: ['C', 'C++', 'Java', 'Python'],
  tools: ['Git', 'GitHub', 'Postman', 'Arcjet'],
}

// `score` is optional: leave it out for a course in progress.
// `status` stands in for the score of a course that isn't finished.
export const education: Course[] = [
  { id: 'mca', name: 'Master of Computer Applications', place: 'Institute of Information Technology & Management (IITM), Janakpuri, New Delhi', dates: '2026 to 2028', status: ['Currently', 'pursuing'] },
  { id: 'bca', name: 'Bachelor of Computer Applications', place: 'MERI College, Guru Gobind Singh Indraprastha University, Delhi', dates: '2023 to 2026', score: '8.73' },
  { id: 'class-12', name: 'Senior secondary (12th)', place: 'Manav Sthali School, Rajender Nagar, Delhi', dates: '2022 to 2023', score: '7.2' },
  { id: 'class-10', name: 'Secondary (10th)', place: 'Manav Sthali School, Rajender Nagar, Delhi', dates: '2020 to 2021', score: '8.8' },
]

// `mark` is the symbol on the 3D seal.
export const certificates: Certificate[] = [
  { id: 'postman', name: 'Postman API Fundamentals Student Expert', issuer: 'Postman', skills: ['REST APIs', 'Postman'], mark: '{ }' },
  { id: 'nptel', name: 'The Joy of Computing using Python', issuer: 'NPTEL', skills: ['Python'], mark: '>>>' },
]

