import { z } from 'zod';

export const newProjectSchema = z.object({
  name: z.string().trim().min(1, 'Enter a project name.').max(80, 'Use 80 characters or fewer.'),
  projectId: z.string()
    .trim()
    .min(1, 'Enter a project ID.')
    .max(48, 'Use 48 characters or fewer.')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and single hyphens.'),
});
