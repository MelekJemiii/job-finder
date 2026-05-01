export const EXPERIENCE_LEVELS = ['Junior', 'Mid', 'Senior'] as const;
export type ExperienceLevel = typeof EXPERIENCE_LEVELS[number];

export const JOB_EXPERIENCE_LEVELS = ['Junior', 'Mid', 'Senior', 'Any'] as const;
export type JobExperienceLevel = typeof JOB_EXPERIENCE_LEVELS[number];

export const LOCATIONS = [
  'Remote','New York','San Francisco','London','Berlin',
  'Paris','Toronto','Sydney','Singapore','Dubai',
  'Amsterdam','Barcelona','Austin','Seattle','Boston',
] as const;

export const SKILLS_SUGGESTIONS = [
  'JavaScript','TypeScript','React','Next.js','Node.js',
  'Python','Django','FastAPI','PostgreSQL','MongoDB',
  'GraphQL','REST API','Docker','Kubernetes','AWS',
  'Git','CI/CD','TailwindCSS','Vue.js','Angular',
];

export const MATCH_THRESHOLD = 70;
export const EMAIL_RATE_LIMIT_MS = 24 * 60 * 60 * 1000;