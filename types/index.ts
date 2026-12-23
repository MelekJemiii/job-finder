export const LEVELS = ['Junior', 'Mid', 'Senior'] as const;
export type Level = (typeof LEVELS)[number];

export const STAGES = ['saved', 'applied', 'interview', 'offer', 'rejected'] as const;
export type Stage = (typeof STAGES)[number];
export const STAGE_NAMES: Record<Stage, string> = { saved: 'Saved', applied: 'Applied', interview: 'Interview', offer: 'Offer', rejected: 'Closed' };

export interface Point {
  lat: number;
  lng: number;
}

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
  /** Where it is, when it could be found on a map. */
  point: Point | null;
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
  point: Point | null;
  /** The longest trip this person accepts, in minutes. 0 means any. */
  maxTrip: number;
  alerts: boolean;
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
  description: string;
  requiredSkills: string[];
  location: string;
  point: Point | null;
  /** Local date and time, as typed: 2026-12-29T14:00 */
  interviewAt: string;
  /** The last day to answer an offer: 2027-01-08 */
  answerBy: string;
  appliedAt: string | null;
  /** Interview questions this person has answered well enough. */
  passed: string[];
  updatedAt: string;
}

export interface Match {
  job: Job;
  score: number;
  have: string[];
  near: { skill: string; by: string }[];
  missing: string[];
  levelOk: boolean;
  placeOk: boolean;
  remote: boolean;
  /** Minutes from home, or null when one of the two places is unknown. */
  trip: number | null;
  top: boolean;
}
