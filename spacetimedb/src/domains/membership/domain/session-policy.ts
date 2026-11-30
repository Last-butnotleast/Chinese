type OidcPolicy = { mode: 'oidc'; issuer: string; audience: string };

type SessionPolicy = { mode: 'development' } | { mode: 'invalid' } | OidcPolicy;

interface OidcClaims {
  issuer: string;
  audience: readonly string[];
}

export function resolveSessionPolicy(
  issuer: string | undefined,
  audience: string | undefined,
): SessionPolicy {
  if (issuer === undefined && audience === undefined) {
    return { mode: 'development' };
  }

  if (!issuer || !audience) {
    return { mode: 'invalid' };
  }

  return { mode: 'oidc', issuer, audience };
}

export function acceptsOidcClaims(
  policy: OidcPolicy,
  claims: OidcClaims | null,
) {
  return (
    claims?.issuer === policy.issuer &&
    claims.audience.includes(policy.audience)
  );
}
