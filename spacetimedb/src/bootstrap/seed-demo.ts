import { demoProjectId } from '../domains/projects/domain/project';
import { app } from '../schema';

export const init = app.init(({ db }) => {
  db.projects.insert({ id: demoProjectId, name: 'Demo project' });
  const demoIssue = { id: 0n, projectId: demoProjectId };

  db.issues.insert({
    ...demoIssue,
    title: 'Try a live update',
    description: 'Close this issue and watch it update in another browser.',
    status: 'open',
  });
  db.issues.insert({
    ...demoIssue,
    title: 'Create a private project',
    description: 'Your new project and its issues are only visible to you.',
    status: 'open',
  });
  db.issues.insert({
    ...demoIssue,
    title: 'Connect a second browser',
    description: 'The shared demo project is visible to each connected user.',
    status: 'closed',
  });
});
