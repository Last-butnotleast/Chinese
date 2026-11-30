import type { ConnectionProblem } from '../../../infrastructure/spacetime/runtime';

type ConnectionRecoveryNoticeProps = {
  problem: ConnectionProblem;
  resetLocalIdentity?: () => void;
};

export function ConnectionRecoveryNotice({ problem, resetLocalIdentity }: ConnectionRecoveryNoticeProps) {
  const canResetLocalIdentity = problem.canResetLocalIdentity && resetLocalIdentity;

  return (
    <section className="connection-recovery" aria-labelledby="connection-recovery-heading">
      <h2 id="connection-recovery-heading">SpacetimeDB connection interrupted</h2>
      <p role="alert">{problem.message}</p>
      {canResetLocalIdentity && (
        <p id="local-identity-reset-note">Existing private projects stay tied to your old identity.</p>
      )}
      <div className="connection-recovery-actions">
        <button type="button" className="button button-primary" onClick={() => window.location.reload()}>
          Retry
        </button>
        {canResetLocalIdentity && (
          <button
            type="button"
            className="button button-secondary"
            aria-describedby="local-identity-reset-note"
            onClick={resetLocalIdentity}
          >
            Reset local identity
          </button>
        )}
      </div>
    </section>
  );
}
