import { t, table } from 'spacetimedb/server';

export const projects = table(
  { name: 'projects' },
  {
    id: t.string().primaryKey(),
    name: t.string(),
  },
);
