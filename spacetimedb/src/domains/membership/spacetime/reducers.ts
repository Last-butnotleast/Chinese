import { SenderError } from 'spacetimedb/server';
import { app, type AppReducerCtx } from '../../../schema';
import { isDemoProject } from '../../projects/domain/project';
import { projectMemberId } from '../domain/membership-key';
import {
  acceptsOidcClaims,
  resolveSessionPolicy,
} from '../domain/session-policy';

export function requireAllowedCaller(ctx: AppReducerCtx) {
  const policy = resolveSessionPolicy(
    ctx.env.AUTH_ISSUER,
    ctx.env.AUTH_AUDIENCE,
  );

  if (policy.mode === 'development') {
    return;
  }

  if (
    policy.mode === 'invalid' ||
    !acceptsOidcClaims(policy, ctx.senderAuth.jwt)
  ) {
    throw new SenderError('Sign in with the configured identity provider.');
  }

  return policy;
}

export function canAccessProject(
  ctx: AppReducerCtx,
  projectId: string,
  member = ctx.sender,
) {
  return (
    isDemoProject(projectId) ||
    ctx.db.projectMembers.id.find(
      projectMemberId(projectId, member.toHexString()),
    ) !== null
  );
}

export function grantProjectMembership(ctx: AppReducerCtx, projectId: string) {
  ctx.db.projectMembers.insert({
    id: projectMemberId(projectId, ctx.sender.toHexString()),
    projectId,
    member: ctx.sender,
  });
}

export const onConnect = app.clientConnected((ctx) => {
  const policy = requireAllowedCaller(ctx);
  if (policy && ctx.connectionId) {
    ctx.db.acceptedConnections.insert({
      id: ctx.connectionId,
      member: ctx.sender,
      issuer: policy.issuer,
      audience: policy.audience,
    });
  }
});

export const onDisconnect = app.clientDisconnected((ctx) => {
  if (ctx.connectionId) {
    ctx.db.acceptedConnections.id.delete(ctx.connectionId);
  }
});
