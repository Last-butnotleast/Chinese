import { t } from 'spacetimedb/server';
import { app } from '../../../schema';
import { visibleProjectIds } from '../../membership';

export const visibleProjects = app.view(
  { name: 'visible_projects', public: true },
  t.array(
    t.row('VisibleProject', {
      id: t.string().primaryKey(),
      name: t.string(),
    }),
  ),
  (ctx) => {
    const rows = [];
    for (const projectId of visibleProjectIds(ctx)) {
      const project = ctx.db.projects.id.find(projectId);
      if (project) rows.push(project);
    }
    return rows;
  },
);
