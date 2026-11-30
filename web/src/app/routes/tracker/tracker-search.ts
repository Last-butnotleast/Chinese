import { defaultParseSearch } from '@tanstack/react-router';
import { z } from 'zod';

const issueFilter = z.enum(['all', 'open', 'closed']);
const projectSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export type IssueFilter = z.infer<typeof issueFilter>;

export const trackerSearch = z.object({
  project: z.string().trim().min(1).optional().catch(undefined),
  status: issueFilter.default('all').catch('all'),
});

export function parseTrackerSearch(search: string) {
  const parsed: Record<string, unknown> = defaultParseSearch(search);
  const project = parsed.project;
  if (typeof project === 'number' || typeof project === 'boolean' || project === null) {
    // The router decodes JSON scalars, but a project slug must retain its spelling.
    const rawProject = new URLSearchParams(search).get('project');
    if (rawProject !== null && projectSlug.test(rawProject)) {
      parsed.project = rawProject;
    }
  }
  return parsed;
}
