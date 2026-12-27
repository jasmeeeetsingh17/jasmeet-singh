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
export type Table = { name: string; columns: string[]; links: string[]; note: string }

const gh = 'https://github.com/jasmeeeetsingh17'

export const me = {
  name: 'Jasmeet Singh',
  email: 'jasmeetsingh1710@gmail.com',
  github: gh,
  linkedin: 'https://www.linkedin.com/in/jasmeet-singh-7a6387239/',
}

export const resume = '/Jasmeet-Singh-Resume.pdf'

// Featured projects get a large panel; the rest are listed together.
export const projects: Project[] = [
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
    id: 'campusflow', name: 'CampusFlow', featured: true,
    summary: 'A classroom management platform that simplifies administration and helps teachers and students stay in touch.',
    details: [
      ['Roles', 'Sign-in with separate student, teacher and admin roles.'],
      ['Management', 'Screens for departments, subjects, classes and enrolments.'],
      ['Invite codes', 'Students join a class with its unique invite code.'],
    ],
    skills: ['React.js', 'Express.js', 'PostgreSQL', 'TypeScript', 'Tailwind CSS', 'REST APIs', 'Refine', 'Drizzle ORM', 'Better Auth'],
    links: { frontend: `${gh}/CampusFlow-FrontEnd-Final`, backend: `${gh}/CampusFlow-BackEnd-Final` },
  },
  {
    id: 'movie-app', name: 'Movie App', featured: true,
    summary: 'Search for a film or browse popular titles from The Movie Database.',
    details: [['Debounced search', 'It waits until you stop typing, so it doesn’t call the API on every key press.']],
    skills: ['React.js', 'JavaScript', 'Tailwind CSS', 'Vite', 'TMDB API'],
    links: { live: 'https://movie-app-gules-six.vercel.app', code: `${gh}/Movie_APP` },
    image: { src: '/shots/movie-app.webp', alt: 'Movie App home page with a search bar above a list of films' },
  },
  {
    id: 'studymate', name: 'StudyMate',
    summary: 'A task manager for students with priorities, due dates, search and completion stats.',
    skills: ['React.js', 'JavaScript', 'Tailwind CSS', 'Firebase'], links: { code: `${gh}/StudyMate` },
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
    id: 'weather', name: 'Weather Dashboard',
    summary: 'Current weather for any city or your own location, written without a framework.',
    skills: ['JavaScript', 'OpenWeatherMap API'], links: { code: `${gh}/Weather_Dashboard` },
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
  frontend: ['HTML', 'CSS', 'JavaScript', 'React.js', 'Tailwind CSS', 'Bootstrap'],
  backend: ['Node.js', 'Express.js', 'Next.js', 'PHP', 'REST APIs'],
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

// Taken from CampusFlow's Drizzle schema (src/db/schema).
export const tables: Table[] = [
  { name: 'departments', columns: ['id', 'code', 'name', 'description'], links: [], note: 'The top of the tree. A department that still has subjects cannot be deleted.' },
  { name: 'subjects', columns: ['id', 'department_id', 'name', 'code', 'description'], links: ['departments'], note: 'Each subject belongs to one department and has its own unique code.' },
  { name: 'classes', columns: ['id', 'subject_id', 'teacher_id', 'invite_code', 'name', 'capacity', 'status', 'schedules'], links: ['subjects', 'user'], note: 'A teacher runs a class for one subject. Every class gets a unique invite code.' },
  { name: 'enrollments', columns: ['id', 'student_id', 'class_id'], links: ['user', 'classes'], note: 'Joins students to classes. Rows are removed when the class or student goes.' },
  { name: 'user', columns: ['id', 'name', 'email', 'image', 'role'], links: [], note: 'One table for everyone. The role is student, teacher or admin.' },
]

export const allSkills = Object.values(skills).flat()
// Skills that at least one project uses.
export const usedSkills = allSkills.filter((s) => projects.some((p) => p.skills.includes(s)))
