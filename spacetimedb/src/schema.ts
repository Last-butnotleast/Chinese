import {
  schema,
  t,
  type InferSchema,
  type ReducerCtx,
  type ViewCtx,
} from 'spacetimedb/server';
import {
  demoReminderDelivered,
  issueReminders,
  issueReminderSchedules,
  issues,
} from './domains/issues/spacetime/tables';
import {
  acceptedConnections,
  projectMembers,
} from './domains/membership/spacetime/tables';
import { projects } from './domains/projects/spacetime/tables';

export const app = schema(
  {
    projects,
    projectMembers,
    issues,
    acceptedConnections,
    issueReminders,
    issueReminderSchedules,
    demoReminderDelivered,
  },
  {
    env: {
      AUTH_ISSUER: t.string().optional(),
      AUTH_AUDIENCE: t.string().optional(),
    },
  },
);

type AppSchema = InferSchema<typeof app>;
export type AppReducerCtx = ReducerCtx<AppSchema>;
export type AppViewCtx = ViewCtx<AppSchema>;
