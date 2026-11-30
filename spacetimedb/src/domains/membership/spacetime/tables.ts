import { t, table } from 'spacetimedb/server';

export const projectMembers = table(
  { name: 'project_members' },
  {
    id: t.string().primaryKey(),
    projectId: t.string(),
    member: t.identity().index('btree'),
  },
);

export const acceptedConnections = table(
  { name: 'accepted_connections' },
  {
    id: t.connectionId().primaryKey(),
    member: t.identity().index('btree'),
    issuer: t.string(),
    audience: t.string(),
  },
);
