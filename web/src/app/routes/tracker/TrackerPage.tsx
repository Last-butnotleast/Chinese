import { Link, getRouteApi } from '@tanstack/react-router';
import { useSelector } from '@xstate/store-react';
import { useState } from 'react';
import { useSpacetimeDB } from 'spacetimedb/tanstack';
import {
  DemoReminderNotice,
  IssueDetailsDialog,
  IssueStatusBadge,
  NewIssueDialog,
  useDemoReminderDelivery,
  useProjectIssues,
} from '../../../domains/issues';
import { NewProjectDialog, useVisibleProjects } from '../../../domains/projects';
import { ConnectionRecoveryNotice } from './ConnectionRecoveryNotice';
import { trackerPanel } from './tracker-panel.store';
import type { IssueFilter } from './tracker-search';

const route = getRouteApi('/');
const defaultProject = 'demo';
const filters: { label: string; value: IssueFilter }[] = [
  { label: 'All issues', value: 'all' },
  { label: 'Open', value: 'open' },
  { label: 'Closed', value: 'closed' },
];

export function TrackerPage() {
  const { project: requestedProject, status } = route.useSearch();
  const { session, connectionRecovery } = route.useRouteContext();
  const navigate = route.useNavigate();
  const { isActive } = useSpacetimeDB();
  const [projects, projectsPending] = useVisibleProjects();
  const [logoutError, setLogoutError] = useState<string>();
  const panel = useSelector(trackerPanel, snapshot => snapshot.context.panel);
  const connectionProblem = useSelector(connectionRecovery.store, snapshot => snapshot.context.problem);
  const selectedProject = projects.find(project => project.id === (requestedProject ?? defaultProject));
  const [issues, issuesPending] = useProjectIssues(selectedProject?.id);
  const isDemoProject = selectedProject?.id === defaultProject;
  const demoReminderIssueId = useDemoReminderDelivery(isDemoProject);
  const demoReminderNotice = isDemoProject && <DemoReminderNotice issueId={demoReminderIssueId} />;
  const openedIssue = panel.kind === 'issue' ? issues.find(issue => issue.id === panel.issueId) : undefined;
  const openCount = issues.filter(issue => issue.status === 'open').length;
  const counts = { all: issues.length, open: openCount, closed: issues.length - openCount };
  const filteredIssues = issues
    .filter(issue => status === 'all' || issue.status === status)
    .sort((left, right) => left.id === right.id ? 0 : left.id > right.id ? -1 : 1);
  const sortedProjects = [...projects].sort((left, right) => {
    if (left.id === defaultProject && right.id !== defaultProject) return -1;
    if (right.id === defaultProject && left.id !== defaultProject) return 1;
    return left.name.localeCompare(right.name);
  });

  const accountLabel = session.displayName || (session.mode === 'dev' ? 'Local session' : 'Signed in');
  const connectionLabel = isActive ? 'Live' : connectionProblem?.stopped ? 'Disconnected' :
    connectionProblem ? 'Reconnecting' : 'Connecting';

  function dismissPanel() {
    trackerPanel.trigger.dismiss();
  }

  function selectNewProject(projectId: string) {
    dismissPanel();
    void navigate({ search: { project: projectId, status: 'all' } });
  }

  async function logout() {
    try {
      await session.logout?.();
    } catch {
      setLogoutError('Sign out failed. Try again.');
    }
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true"><i /></span>
          Issue Tracker
        </div>
        <nav className="projects" aria-label="Projects">
          <div className="projects-heading">
            <h2>Projects</h2>
            <button
              className="icon-button project-add"
              type="button"
              aria-label="New project"
              title="New project"
              disabled={!isActive}
              onClick={() => trackerPanel.trigger.open({ panel: { kind: 'new-project' } })}
            >
              +
            </button>
          </div>
          {sortedProjects.map(project => (
            <Link
              key={project.id}
              to="/"
              search={{ project: project.id, status: 'all' }}
              aria-current={project.id === selectedProject?.id ? 'page' : undefined}
              className={`project-link${project.id === selectedProject?.id ? ' project-selected' : ''}`}
              onClick={dismissPanel}
            >
              <span className="project-icon" aria-hidden="true">{project.name.slice(0, 1).toUpperCase()}</span>
              <span>{project.name}</span>
            </Link>
          ))}
        </nav>
        <div className="account">
          <span className="account-avatar" aria-hidden="true">{accountLabel.slice(0, 1).toUpperCase()}</span>
          <span className="account-name">{accountLabel}</span>
          {session.logout && <button type="button" className="logout" onClick={() => void logout()}>Sign out</button>}
          {logoutError && <span className="logout-error" role="alert">{logoutError}</span>}
        </div>
      </aside>

      <main className="workspace" aria-label="Project issues">
        <header className="workspace-header">
          <div className="workspace-breadcrumb">
            Projects <span aria-hidden="true">/</span> {selectedProject?.name ?? 'Issues'}
          </div>
          <div className={`connection-state${isActive ? ' connected' : ''}`} role="status">
            <span aria-hidden="true" />{connectionLabel}
          </div>
        </header>

        <section className="workspace-content">
          <div className="page-heading">
            <div>
              <h1>{selectedProject?.name ?? 'Issues'}</h1>
              {selectedProject && <p>{selectedProject.id === defaultProject ? 'Shared project' : 'Private project'}</p>}
            </div>
            {selectedProject && (
              <button
                className="button button-primary"
                type="button"
                disabled={!isActive}
                onClick={() => trackerPanel.trigger.open({ panel: { kind: 'new-issue' } })}
              >
                <span aria-hidden="true">+</span> New issue
              </button>
            )}
          </div>

          {!openedIssue && demoReminderNotice}

          {!isActive && connectionProblem && (
            <ConnectionRecoveryNotice problem={connectionProblem} resetLocalIdentity={connectionRecovery.resetLocalIdentity} />
          )}

          {projectsPending ? (
            !connectionProblem && <p className="empty-state">Loading projects…</p>
          ) : !selectedProject ? (
            <p className="empty-state">Project unavailable. Choose a project from the sidebar.</p>
          ) : (
            <div className="issue-board">
              <nav className="filters" aria-label="Issue status">
                {filters.map(filter => (
                  <Link
                    key={filter.value}
                    to="/"
                    search={previous => ({ ...previous, status: filter.value })}
                    aria-current={filter.value === status ? 'page' : undefined}
                    className={`filter${filter.value === status ? ' filter-selected' : ''}`}
                  >
                    {filter.label}
                    {!issuesPending && <span>{counts[filter.value]}</span>}
                  </Link>
                ))}
              </nav>
              {issuesPending ? (
                <p className="empty-state">Loading issues…</p>
              ) : filteredIssues.length === 0 ? (
                <p className="empty-state">{status === 'all' ? 'No issues yet.' : `No ${status} issues.`}</p>
              ) : (
                <ul className="issue-list">
                  {filteredIssues.map(issue => (
                    <li key={issue.id.toString()}>
                      <button
                        className="issue-row"
                        type="button"
                        onClick={() => trackerPanel.trigger.open({ panel: { kind: 'issue', issueId: issue.id } })}
                      >
                        <span className="issue-id">#{issue.id.toString()}</span>
                        <span className="issue-title">{issue.title}</span>
                        <IssueStatusBadge status={issue.status} />
                        <span className="issue-chevron" aria-hidden="true">›</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>
      </main>

      {panel.kind === 'new-project' && (
        <NewProjectDialog connected={isActive} onCreated={selectNewProject} onDismiss={dismissPanel} />
      )}
      {panel.kind === 'new-issue' && selectedProject && (
        <NewIssueDialog connected={isActive} projectId={selectedProject.id} onDismiss={dismissPanel} />
      )}
      {openedIssue && (
        <IssueDetailsDialog
          key={openedIssue.id.toString()}
          issue={openedIssue}
          connected={isActive}
          demoReminderNotice={demoReminderNotice}
          onDismiss={dismissPanel}
        />
      )}
    </div>
  );
}
