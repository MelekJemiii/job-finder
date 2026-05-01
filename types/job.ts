import mongoose from 'mongoose';

export interface IJob {
  _id: mongoose.Types.ObjectId;
  title: string;
  company: string;
  description: string;
  requiredSkills: string[];
  location: string;
  salary: { min: number; max: number; currency: string };
  experienceLevel: 'Junior' | 'Mid' | 'Senior' | 'Any';
  isActive: boolean;
  postedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IJobPlain {
  _id: string;
  title: string;
  company: string;
  description: string;
  requiredSkills: string[];
  location: string;
  salary: { min: number; max: number; currency: string };
  experienceLevel: 'Junior' | 'Mid' | 'Senior' | 'Any';
  isActive: boolean;
  postedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IJobWithScore {
  job: IJobPlain;
  matchScore: number;
  matchedSkills: string[];
  isHighMatch: boolean;
}

export interface IJobForm {
  title: string;
  company: string;
  description: string;
  requiredSkills: string[];
  location: string;
  salary: { min: number; max: number; currency: string };
  experienceLevel: 'Junior' | 'Mid' | 'Senior' | 'Any';
}