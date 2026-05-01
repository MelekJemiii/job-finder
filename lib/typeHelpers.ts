import { IJob, IJobPlain } from '@/types/job';
import { IUser, IUserPlain, IUserPublic } from '@/models/User';

/**
 * Convert a Mongoose Job document to a plain object with string IDs
 */
export function toPlainJob(job: IJob | any): IJobPlain {
  return {
    _id: job._id?.toString() || job._id,
    title: job.title,
    company: job.company,
    description: job.description,
    requiredSkills: job.requiredSkills,
    location: job.location,
    salary: job.salary,
    experienceLevel: job.experienceLevel,
    isActive: job.isActive,
    postedBy: job.postedBy?.toString() || job.postedBy,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };
}

/**
 * Convert multiple Mongoose Job documents to plain objects
 */
export function toPlainJobs(jobs: (IJob | any)[]): IJobPlain[] {
  return jobs.map(toPlainJob);
}

/**
 * Convert a Mongoose User document to a plain object with string IDs
 */
export function toPlainUser(user: IUser | any): IUserPlain {
  return {
    _id: user._id?.toString() || user._id,
    email: user.email,
    password: user.password,
    name: user.name,
    skills: user.skills,
    experienceLevel: user.experienceLevel,
    preferredLocation: user.preferredLocation,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

/**
 * Convert a Mongoose User document to a public object (excludes password)
 */
export function toPublicUser(user: IUser | any): IUserPublic {
  return {
    _id: user._id?.toString() || user._id,
    email: user.email,
    name: user.name,
    skills: user.skills,
    experienceLevel: user.experienceLevel,
    preferredLocation: user.preferredLocation,
    role: user.role,
    createdAt: user.createdAt,
  };
}

/**
 * Convert multiple Mongoose User documents to plain objects
 */
export function toPlainUsers(users: (IUser | any)[]): IUserPlain[] {
  return users.map(toPlainUser);
}

/**
 * Convert multiple Mongoose User documents to public objects
 */
export function toPublicUsers(users: (IUser | any)[]): IUserPublic[] {
  return users.map(toPublicUser);
}