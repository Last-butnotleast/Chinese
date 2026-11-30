import { ConnectionId } from 'spacetimedb';
import {
  createModuleTestHarness,
  TestAuth,
} from 'spacetimedb/server/test-utils';
import { describe, expect, it } from 'vitest';
import app, * as moduleExports from '../src/index';
import type { AppReducerCtx } from '../src/schema';

const issuer = 'https://example.test/realms/team';
const audience = 'spacetime-web';

function authenticated(
  subject: string,
  connection: bigint,
  tokenAudience = audience,
  tokenIssuer = issuer,
) {
  return TestAuth.fromJwtPayload(
    JSON.stringify({ iss: tokenIssuer, sub: subject, aud: tokenAudience }),
    new ConnectionId(connection),
  );
}

const alice = authenticated('alice', 1n);
const bob = authenticated('bob', 2n);

function fixture(authIssuer?: string, authAudience?: string) {
  const db = createModuleTestHarness(app, moduleExports);

  // The test harness replaces database syscalls but has no host environment.
  const environment: AppReducerCtx['env'] = {
    AUTH_ISSUER: authIssuer,
    AUTH_AUDIENCE: authAudience,
    get: () => {
      throw new Error('Use the named environment fields in module tests.');
    },
  };

  function run<Result>(
    auth: TestAuth,
    callback: (ctx: AppReducerCtx) => Result,
  ) {
    return db.withReducerTx(auth, (ctx) =>
      callback(Object.assign(ctx, { env: environment })),
    );
  }

  function view(auth: TestAuth) {
    return { ...db.viewContext(auth), env: environment };
  }

  function procedure(auth: TestAuth) {
    const ctx = db.procedureContext(auth);
    const withTx = ctx.withTx.bind(ctx);
    ctx.withTx = (callback) =>
      withTx((tx) => callback(Object.assign(tx, { env: environment })));
    return ctx;
  }

  run(TestAuth.internal(), (ctx) => moduleExports.init(ctx, {}));
  return { db, procedure, run, view };
}

describe('issue tracker module', () => {
  it('shares committed issue updates with callers in the demo project', () => {
    const { run, view } = fixture();
    const initial = moduleExports.visibleIssues(view(bob));
    const issue = initial.find((row) => row.title === 'Try a live update');
    if (!issue) throw new Error('Missing the starter demo issue');

    expect(issue.status).toBe('open');
    run(alice, (ctx) => moduleExports.closeIssue(ctx, { issueId: issue.id }));
    run(alice, (ctx) => moduleExports.closeIssue(ctx, { issueId: issue.id }));
    expect(moduleExports.visibleIssues(view(bob))).toContainEqual({
      ...issue,
      status: 'closed',
    });

    run(bob, (ctx) => moduleExports.reopenIssue(ctx, { issueId: issue.id }));
    expect(moduleExports.visibleIssues(view(alice))).toContainEqual(issue);
  });

  it('limits private project reads and writes to the project member', () => {
    const { run, view } = fixture();

    run(alice, (ctx) =>
      moduleExports.createProject(ctx, {
        projectId: 'private-board',
        name: 'Private board',
      }),
    );
    run(alice, (ctx) =>
      moduleExports.createIssue(ctx, {
        projectId: 'private-board',
        title: 'Private issue',
        description: '',
      }),
    );

    const issue = moduleExports
      .visibleIssues(view(alice))
      .find((row) => row.projectId === 'private-board');
    if (!issue) throw new Error('The owner could not read their issue');

    expect(moduleExports.visibleProjects(view(alice))).toContainEqual({
      id: 'private-board',
      name: 'Private board',
    });
    expect(moduleExports.visibleProjects(view(bob))).toEqual([
      { id: 'demo', name: 'Demo project' },
    ]);
    expect(moduleExports.visibleIssues(view(bob))).not.toContainEqual(issue);

    expect(() =>
      run(bob, (ctx) =>
        moduleExports.createIssue(ctx, {
          projectId: 'private-board',
          title: 'Unauthorized issue',
          description: '',
        }),
      ),
    ).toThrow('Project unavailable.');
    expect(() =>
      run(bob, (ctx) => moduleExports.closeIssue(ctx, { issueId: issue.id })),
    ).toThrow('Issue unavailable.');
    expect(moduleExports.visibleIssues(view(alice))).toContainEqual(issue);
  });

  it('checks and normalizes user input on the server', () => {
    const { run, view } = fixture();

    expect(() =>
      run(alice, (ctx) =>
        moduleExports.createProject(ctx, {
          projectId: 'Bad slug',
          name: 'Board',
        }),
      ),
    ).toThrow('lowercase');
    expect(() =>
      run(alice, (ctx) =>
        moduleExports.createProject(ctx, {
          projectId: 'demo',
          name: 'A duplicate',
        }),
      ),
    ).toThrow('already in use');
    expect(() =>
      run(alice, (ctx) =>
        moduleExports.createIssue(ctx, {
          projectId: 'demo',
          title: '  ',
          description: '',
        }),
      ),
    ).toThrow('Enter a title');

    run(alice, (ctx) =>
      moduleExports.createIssue(ctx, {
        projectId: 'demo',
        title: '  Release checklist ',
        description: ' Check the changelog. ',
      }),
    );
    expect(moduleExports.visibleIssues(view(alice))).toContainEqual(
      expect.objectContaining({
        title: 'Release checklist',
        description: 'Check the changelog.',
      }),
    );
    expect(moduleExports.visibleProjects(view(alice))).toHaveLength(1);
    expect(moduleExports.visibleIssues(view(alice))).toHaveLength(4);
  });

  it('enforces configured OIDC claims for connections and mutations', () => {
    const { run, view } = fixture(issuer, audience);
    const rejectedCallers = [
      TestAuth.internal(),
      authenticated('eve', 3n, 'another-client'),
      authenticated(
        'eve',
        4n,
        audience,
        'https://other.example.test/realms/team',
      ),
    ];

    for (const denied of rejectedCallers) {
      expect(() =>
        run(denied, (ctx) => moduleExports.onConnect(ctx, {})),
      ).toThrow('configured identity provider');
      expect(() =>
        run(denied, (ctx) =>
          moduleExports.createIssue(ctx, {
            projectId: 'demo',
            title: 'Denied issue',
            description: '',
          }),
        ),
      ).toThrow('configured identity provider');
      expect(moduleExports.visibleProjects(view(denied))).toEqual([]);
    }

    expect(moduleExports.visibleIssues(view(alice))).toEqual([]);
    run(alice, (ctx) => moduleExports.onConnect(ctx, {}));
    expect(moduleExports.visibleIssues(view(alice))).toHaveLength(3);
    run(alice, (ctx) => moduleExports.onDisconnect(ctx, {}));
    expect(moduleExports.visibleIssues(view(alice))).toEqual([]);
  });

  it('fails closed for a partial or empty OIDC configuration', () => {
    for (const { run, view } of [
      fixture(issuer),
      fixture(undefined, audience),
      fixture('', ''),
    ]) {
      expect(() =>
        run(alice, (ctx) => moduleExports.onConnect(ctx, {})),
      ).toThrow('configured identity provider');
      expect(moduleExports.visibleProjects(view(alice))).toEqual([]);
    }
  });
});

describe('issue reminders', () => {
  it('schedules once per caller and emits a transient event on demo delivery', () => {
    const { db, procedure, run, view } = fixture(issuer, audience);
    run(alice, (ctx) => moduleExports.onConnect(ctx, {}));
    run(bob, (ctx) => moduleExports.onConnect(ctx, {}));
    const { id: issueId } = db.db.issues.id.find(1n)!;

    const dueAt = moduleExports.scheduleIssueReminder(procedure(alice), {
      issueId,
    });
    const firstJob = db.db.issueReminderSchedules.scheduledId.find(1n);
    if (!firstJob) throw new Error('Missing reminder schedule row');

    expect(dueAt.microsSinceUnixEpoch).toBe(5_000_000n);
    expect(
      moduleExports.scheduleIssueReminder(procedure(alice), { issueId }),
    ).toEqual(dueAt);
    expect(db.db.issueReminderSchedules.count()).toBe(1n);
    expect(moduleExports.myIssueReminders(view(alice))).toEqual([
      { issueId, dueAt, status: 'scheduled' },
    ]);
    expect(moduleExports.myIssueReminders(view(bob))).toEqual([]);
    expect(() =>
      run(alice, (ctx) =>
        moduleExports.deliverIssueReminder(ctx, { arg: firstJob }),
      ),
    ).toThrow('Only the scheduler can deliver issue reminders.');

    db.clock.set(dueAt);
    run(TestAuth.internal(), (ctx) => {
      moduleExports.deliverIssueReminder(ctx, { arg: firstJob });
      moduleExports.deliverIssueReminder(ctx, { arg: firstJob });
      expect(Array.from(ctx.db.demoReminderDelivered.iter())).toEqual([
        { issueId },
      ]);
    });
    expect(db.db.demoReminderDelivered.count()).toBe(0n);
    expect(moduleExports.myIssueReminders(view(alice))).toEqual([
      { issueId, dueAt, status: 'delivered' },
    ]);
  });

  it('cancels a closed issue and disregards its old job after rescheduling', () => {
    const { db, procedure, run, view } = fixture();
    const issueId = 1n;
    const dueAt = moduleExports.scheduleIssueReminder(procedure(alice), {
      issueId,
    });
    const firstJob = db.db.issueReminderSchedules.scheduledId.find(1n);
    if (!firstJob) throw new Error('Missing reminder schedule row');

    run(bob, (ctx) => moduleExports.closeIssue(ctx, { issueId }));
    db.clock.set(dueAt);
    run(TestAuth.internal(), (ctx) => {
      moduleExports.deliverIssueReminder(ctx, { arg: firstJob });
      expect(ctx.db.demoReminderDelivered.count()).toBe(0n);
    });
    expect(moduleExports.myIssueReminders(view(alice))).toEqual([
      { issueId, dueAt, status: 'cancelled' },
    ]);
    expect(() =>
      moduleExports.scheduleIssueReminder(procedure(alice), { issueId }),
    ).toThrow('Only open issues can be scheduled for a reminder.');

    run(bob, (ctx) => moduleExports.reopenIssue(ctx, { issueId }));
    const nextDueAt = moduleExports.scheduleIssueReminder(procedure(alice), {
      issueId,
    });
    expect(nextDueAt.microsSinceUnixEpoch).toBe(10_000_000n);
    run(TestAuth.internal(), (ctx) =>
      moduleExports.deliverIssueReminder(ctx, { arg: firstJob }),
    );
    expect(moduleExports.myIssueReminders(view(alice))).toEqual([
      { issueId, dueAt: nextDueAt, status: 'scheduled' },
    ]);
  });

  it('delivers private reminders without broadcasting and reevaluates revoked access', () => {
    const { db, procedure, run, view } = fixture();
    const projectId = 'private-reminders';
    run(alice, (ctx) =>
      moduleExports.createProject(ctx, {
        projectId,
        name: 'Private reminders',
      }),
    );
    run(alice, (ctx) =>
      moduleExports.createIssue(ctx, {
        projectId,
        title: 'Private issue',
        description: '',
      }),
    );
    const issue = moduleExports
      .visibleIssues(view(alice))
      .find((row) => row.projectId === projectId);
    if (!issue) throw new Error('Missing private issue');

    const issueId = issue.id;
    expect(() =>
      moduleExports.scheduleIssueReminder(procedure(bob), { issueId }),
    ).toThrow('Issue unavailable.');
    const dueAt = moduleExports.scheduleIssueReminder(procedure(alice), {
      issueId,
    });
    const firstJob = db.db.issueReminderSchedules.scheduledId.find(1n);
    if (!firstJob) throw new Error('Missing reminder schedule row');

    db.clock.set(dueAt);
    run(TestAuth.internal(), (ctx) => {
      moduleExports.deliverIssueReminder(ctx, { arg: firstJob });
      expect(ctx.db.demoReminderDelivered.count()).toBe(0n);
    });
    expect(moduleExports.myIssueReminders(view(alice))).toEqual([
      { issueId, dueAt, status: 'delivered' },
    ]);
    expect(moduleExports.myIssueReminders(view(bob))).toEqual([]);

    const nextDueAt = moduleExports.scheduleIssueReminder(procedure(alice), {
      issueId,
    });
    const secondJob = db.db.issueReminderSchedules.scheduledId.find(2n);
    if (!secondJob) throw new Error('Missing second reminder schedule row');

    const membership = Array.from(db.db.projectMembers.iter()).find(
      (row) => row.projectId === projectId,
    );
    if (!membership) throw new Error('Missing private project membership');
    db.db.projectMembers.id.delete(membership.id);
    expect(moduleExports.myIssueReminders(view(alice))).toEqual([]);
    db.clock.set(nextDueAt);
    run(TestAuth.internal(), (ctx) => {
      moduleExports.deliverIssueReminder(ctx, { arg: secondJob });
      expect(ctx.db.demoReminderDelivered.count()).toBe(0n);
    });
    expect(db.db.issueReminders.id.find(secondJob.reminderId)?.status).toBe(
      'cancelled',
    );
  });
});
