import type { AppViewCtx } from '../../../schema';
import { demoProjectId } from '../../projects/domain/project';
import { resolveSessionPolicy } from '../domain/session-policy';

function canReadApplication(ctx: AppViewCtx) {
  const policy = resolveSessionPolicy(
    ctx.env.AUTH_ISSUER,
    ctx.env.AUTH_AUDIENCE,
  );

  if (policy.mode === 'development') {
    return true;
  }
  if (policy.mode === 'invalid') {
    return false;
  }

  // Views receive an identity but cannot inspect its JWT.
  for (const connection of ctx.db.acceptedConnections.member.filter(
    ctx.sender,
  )) {
    if (
      connection.issuer === policy.issuer &&
      connection.audience === policy.audience
    ) {
      return true;
    }
  }
  return false;
}

export function* visibleProjectIds(ctx: AppViewCtx) {
  if (!canReadApplication(ctx)) {
    return;
  }

  yield demoProjectId;
  for (const membership of ctx.db.projectMembers.member.filter(ctx.sender)) {
    yield membership.projectId;
  }
}
