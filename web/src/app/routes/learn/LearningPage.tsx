import { getRouteApi } from '@tanstack/react-router';
import { Button } from '@ui-sdk/react/button';
import { useSelector } from '@xstate/store-react';
import { useMemo, useState } from 'react';
import {
  isRadicalAnswer,
  RadicalAudioButton,
  RadicalCard,
  sortRadicals,
  useRadicals,
} from '../../../domains/radicals';
import { CardWheel } from '../../../shared/ui/CardWheel';
import { LessonLayout } from '../../routing/LessonLayout';
import { BrowseOrderSelect } from './BrowseOrderSelect';
import { ConnectionRecoveryNotice } from './ConnectionRecoveryNotice';
import { LearningSession } from './LearningSession';
import { studyOrderOptions } from './StudyOptions';
import { createLearningStore } from './learning.store';

const route = getRouteApi('/');

export function LearningPage() {
  const { connectionRecovery } = route.useRouteContext();
  const [learning] = useState(createLearningStore);
  const { order, index, sessionOpen } = useSelector(learning, (snapshot) => snapshot.context);
  const connectionProblem = useSelector(connectionRecovery.store, (snapshot) => snapshot.context.problem);
  const { radicals, pending, error } = useRadicals(order);
  const characters = useMemo(() => radicals.map((entry) => entry.character), [radicals]);
  const radical = radicals[index];
  const notice = connectionProblem && (
    <ConnectionRecoveryNotice
      problem={connectionProblem}
      resetLocalIdentity={connectionRecovery.resetLocalIdentity}
    />
  );

  return (
    <LessonLayout
      onStartSession={sessionOpen ? undefined : () => learning.trigger.openSession()}
      startSessionDisabled={radicals.length === 0}
    >
      <main className={sessionOpen ? 'learning-page' : 'learning-page browse-page'}>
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
            </div>

            <div className="browse-layout">
              <BrowseOrderSelect
                value={order}
                onChange={(value) => learning.trigger.chooseOrder({ order: value })}
              />

              <div className="learning-stage">
                {notice}

                {radical && (
                  <div className="card-browser">
                    <RadicalCard
                      radical={radical}
                      position={index + 1}
                      total={radicals.length}
                      onPrevious={() => learning.trigger.previous()}
                      onNext={() => learning.trigger.next({ total: radicals.length })}
                    />
                    <CardWheel
                      characters={characters}
                      index={index}
                      onSelect={(nextIndex) => learning.trigger.selectCard({
                        index: nextIndex,
                        total: radicals.length,
                      })}
                      lang="zh-Hant"
                      label="Radikal wählen"
                    />
                  </div>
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
    </LessonLayout>
  );
}
