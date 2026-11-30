import { getRouteApi } from '@tanstack/react-router';
import { Button } from '@ui-sdk/react/button';
import { Radio, RadioGroup, RadioIndicator } from '@ui-sdk/react/radio';
import { useSelector } from '@xstate/store-react';
import { useId, useState } from 'react';
import { RadicalCard, useRadicals, type StudyOrder } from '../../../domains/radicals';
import { ConnectionRecoveryNotice } from './ConnectionRecoveryNotice';
import { createLearningStore } from './learning.store';

const route = getRouteApi('/');
const orders: { value: StudyOrder; label: string }[] = [
  { value: 'meaning', label: 'Deutsche Bedeutung' },
  { value: 'pinyin', label: 'Pinyin' },
  { value: 'strokes', label: 'Strichzahl' },
];

export function LearningPage() {
  const { connectionRecovery } = route.useRouteContext();
  const [learning] = useState(createLearningStore);
  const orderLabelId = useId();
  const { order, index, revealed } = useSelector(learning, (snapshot) => snapshot.context);
  const connectionProblem = useSelector(connectionRecovery.store, (snapshot) => snapshot.context.problem);
  const { radicals, pending, error } = useRadicals(order);
  const radical = radicals[index];

  return (
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <span className="brand">
            <span className="brand-mark" lang="zh-Hans" aria-hidden="true">中</span>
            Chinesisch
          </span>
        </div>
      </header>

      <main className="learning-page">
        <h1>Radikale lernen</h1>

        <div className="learning-layout">
          <div>
            <p className="study-order-label" id={orderLabelId}>Reihenfolge</p>
            <RadioGroup<StudyOrder>
              className="study-orders"
              aria-labelledby={orderLabelId}
              value={order}
              onValueChange={(value) => {
                if (value !== null) learning.trigger.chooseOrder({ order: value });
              }}
            >
              {orders.map(({ value, label }) => (
                <Radio className="study-order" key={value} value={value}>
                  <span className="study-order-icon" aria-hidden="true">
                    <RadioIndicator className="study-order-indicator" />
                  </span>
                  {label}
                </Radio>
              ))}
            </RadioGroup>
          </div>

          <div className="learning-stage">
            {connectionProblem && (
              <ConnectionRecoveryNotice
                problem={connectionProblem}
                resetLocalIdentity={connectionRecovery.resetLocalIdentity}
              />
            )}

            {radical && (
              <RadicalCard
                radical={radical}
                position={index + 1}
                total={radicals.length}
                revealed={revealed}
                onRevealChange={(value) => learning.trigger.setAnswer({ revealed: value })}
                onPrevious={() => learning.trigger.previous()}
                onNext={() => learning.trigger.next({ total: radicals.length })}
              />
            )}
            {radicals.length > 0 && !radical && (
              <section className="learning-card card-completion" aria-labelledby="completion-heading">
                <h2 id="completion-heading" tabIndex={-1} ref={(heading) => { heading?.focus(); }}>
                  Durchgang abgeschlossen
                </h2>
                <Button className="button button-accent" onClick={() => learning.trigger.restart()}>
                  Neu starten
                </Button>
              </section>
            )}
            {!radicals.length && !connectionProblem && (
              <section className="learning-card card-placeholder">
                {pending && !error ? (
                  <p role="status">Lernkarten werden geladen…</p>
                ) : (
                  <>
                    <p role="alert">
                      {error?.message ?? 'Keine Lernkarten verfügbar.'}
                    </p>
                    <Button className="button button-accent" onClick={() => window.location.reload()}>
                      Erneut versuchen
                    </Button>
                  </>
                )}
              </section>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
