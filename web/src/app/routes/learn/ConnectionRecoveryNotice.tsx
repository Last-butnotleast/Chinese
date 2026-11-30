import { Button } from '@ui-sdk/react/button';
import type { ConnectionProblem } from '../../../infrastructure/spacetime/runtime';

type ConnectionRecoveryNoticeProps = {
  problem: ConnectionProblem;
  resetLocalIdentity?: () => void;
};

export function ConnectionRecoveryNotice({ problem, resetLocalIdentity }: ConnectionRecoveryNoticeProps) {
  return (
    <section className="notice" aria-labelledby="connection-recovery-heading">
      <h2 id="connection-recovery-heading">Verbindung unterbrochen</h2>
      <p role="status">{problem.stopped ? 'Verbindung getrennt' : 'Verbindung wird wiederhergestellt'}</p>
      <p role="alert">{problem.message}</p>
      <div className="notice-actions">
        <Button className="button button-accent" onClick={() => window.location.reload()}>
          Erneut versuchen
        </Button>
        {problem.canResetLocalIdentity && resetLocalIdentity && (
          <Button className="button button-outline" onClick={resetLocalIdentity}>
            Lokale Identität zurücksetzen
          </Button>
        )}
      </div>
    </section>
  );
}
