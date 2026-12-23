export const LEVELS = ['Junior', 'Mid', 'Senior'] as const;
export type Level = (typeof LEVELS)[number];

export const STAGES = ['saved', 'applied', 'interview', 'offer', 'rejected'] as const;
export type Stage = (typeof STAGES)[number];
export const STAGE_NAMES: Record<Stage, string> = { saved: 'Saved', applied: 'Applied', interview: 'Interview', offer: 'Offer', rejected: 'Closed' };

export interface Job {
  _id: string;
  title: string;
  company: string;
  description: string;
  requiredSkills: string[];
  location: string;
  salary: { min: number; max: number; currency: string };
  experienceLevel: Level | 'Any';
  isActive: boolean;
  url: string;
  createdAt: string;
}

export interface Profile {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  skills: string[];
  experienceLevel: Level;
  preferredLocation: string;
  resume: string;
}

export interface Application {
  _id: string;
  jobId: string | null;
  title: string;
  company: string;
  url: string;
  stage: Stage;
  note: string;
  letter: string;
  updatedAt: string;
}

export interface Match {
  job: Job;
  score: number;
  have: string[];
  missing: string[];
  levelOk: boolean;
  placeOk: boolean;
  top: boolean;
}
