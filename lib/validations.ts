import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  skills: z.array(z.string()).default([]),
  experienceLevel: z.enum(['Junior', 'Mid', 'Senior']).default('Junior'),
  preferredLocation: z.string().default(''),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const jobSchema = z.object({
  title: z.string().min(2),
  company: z.string().min(1),
  description: z.string().min(10),
  requiredSkills: z.array(z.string()).default([]),
  location: z.string().min(1),
  salary: z.object({
    min: z.number(),
    max: z.number(),
    currency: z.string().default('USD'),
  }),
  experienceLevel: z.enum(['Junior', 'Mid', 'Senior', 'Any']).default('Any'),
  isActive: z.boolean().default(true),
});

// Zod fills in defaults even on a partial schema, so a PATCH with only a title would reset the
// skills and re-open the job. Updates use the same fields without their defaults.
export const jobUpdateSchema = z
  .object({
    ...jobSchema.shape,
    requiredSkills: z.array(z.string()),
    salary: z.object({ min: z.number(), max: z.number(), currency: z.string().default('USD') }),
    experienceLevel: z.enum(['Junior', 'Mid', 'Senior', 'Any']),
    isActive: z.boolean(),
  })
  .partial();

export const profileSchema = z.object({
  name: z.string().min(2).optional(),
  skills: z.array(z.string()).optional(),
  experienceLevel: z.enum(['Junior', 'Mid', 'Senior']).optional(),
  preferredLocation: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type JobInput = z.infer<typeof jobSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
