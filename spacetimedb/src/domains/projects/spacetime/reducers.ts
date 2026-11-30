import { SenderError, t } from 'spacetimedb/server';
import { app } from '../../../schema';
import { grantProjectMembership, requireAllowedCaller } from '../../membership';
import { isDemoProject, validateProject } from '../domain/project';

export const createProject = app.reducer(
  { projectId: t.string(), name: t.string() },
  (ctx, { projectId, name }) => {
    requireAllowedCaller(ctx);

    const project = validateProject(projectId, name);
    if (!project.valid) {
      throw new SenderError(project.message);
    }
    if (isDemoProject(projectId) || ctx.db.projects.id.find(projectId)) {
      throw new SenderError('That project URL is already in use.');
    }

    ctx.db.projects.insert(project.value);
    grantProjectMembership(ctx, projectId);
  },
);
