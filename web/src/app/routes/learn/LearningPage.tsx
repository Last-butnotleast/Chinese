import { getRouteApi } from '@tanstack/react-router';
import { Button } from '@ui-sdk/react/button';
import { useSelector } from '@xstate/store-react';
import { useState } from 'react';
import {
  isRadicalAnswer,
  RadicalAudioButton,
  RadicalCard,
  sortRadicals,
  useRadicals,
} from '../../../domains/radicals';
import { ConnectionRecoveryNotice } from './ConnectionRecoveryNotice';
import { LearningSession } from './LearningSession';
import { StudyOptions, studyOrderOptions } from './StudyOptions';
import { createLearningStore } from './learning.store';

const route = getRouteApi('/');

export function LearningPage() {
  const { connectionRecovery } = route.useRouteContext();
  const [learning] = useState(createLearningStore);
  const { order, index, sessionOpen } = useSelector(learning, (snapshot) => snapshot.context);
  const connectionProblem = useSelector(connectionRecovery.store, (snapshot) => snapshot.context.problem);
  const { radicals, pending, error } = useRadicals(order);
  const radical = radicals[index];
  const notice = connectionProblem && (
    <ConnectionRecoveryNotice
      problem={connectionProblem}
      resetLocalIdentity={connectionRecovery.resetLocalIdentity}
    />
  );

  return (
    <>
      <main className="learning-page">
        {sessionOpen ? (
          <LearningSession
            cards={radicals}
            ordering={{ initial: order, options: studyOrderOptions, sort: sortRadicals }}
            describeCard={(card) => ({
              id: card.radicalIndex,
              character: card.character,
              solution: card.meaning,
              audio: <RadicalAudioButton radical={card} />,
              testId: 'radical-character',
            })}
            acceptsAnswer={isRadicalAnswer}
            notice={notice}
            onExit={() => learning.trigger.closeSession()}
          />
        ) : (
          <>
            <div className="learning-heading">
              <h1>Radikale lernen</h1>
              <Button
                className="button button-outline"
                disabled={radicals.length === 0}
                onClick={() => learning.trigger.openSession()}
              >
                Lernsession starten
              </Button>
            </div>

            <div className="learning-layout">
              <StudyOptions
                label="Reihenfolge"
                options={studyOrderOptions}
                value={order}
                onChange={(value) => learning.trigger.chooseOrder({ order: value })}
              />

              <div className="learning-stage">
                {notice}

                {radical && (
                  <RadicalCard
                    radical={radical}
                    position={index + 1}
                    total={radicals.length}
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
          </>
        )}
      </main>
      <footer className="learning-footer">
        <a href={`${import.meta.env.BASE_URL}audio/radicals/ATTRIBUTION.txt`} target="_blank" rel="noopener">
          Audioquelle
        </a>
      </footer>
    </>
  );
}
