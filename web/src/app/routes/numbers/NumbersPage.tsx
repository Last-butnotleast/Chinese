import { Button } from '@ui-sdk/react/button';
import { createStore, useSelector } from '@xstate/store-react';
import { useState } from 'react';
import { isNumberAnswer, NumberAudioButton, NumberCard, numberCatalog } from '../../../domains/numbers';
import { CardWheel } from '../../../shared/ui/CardWheel';
import { LessonLayout } from '../../routing/LessonLayout';
import { LearningSession } from '../learn/LearningSession';

const numberCharacters = numberCatalog.map((entry) => entry.character);

function createNumbersStore() {
  return createStore({
    context: { index: 0, sessionOpen: false },
    on: {
      openSession: (context) => ({ ...context, sessionOpen: true }),
      closeSession: (context) => ({ ...context, sessionOpen: false }),
      selectCard: (context, event: { index: number }) => ({
        ...context,
        index: Math.max(0, Math.min(event.index, numberCatalog.length - 1)),
      }),
      previous: (context) => ({ ...context, index: Math.max(context.index - 1, 0) }),
      next: (context) => ({ ...context, index: Math.min(context.index + 1, numberCatalog.length) }),
      restart: (context) => ({ ...context, index: 0 }),
    },
  });
}

export function NumbersPage() {
  const [learning] = useState(createNumbersStore);
  const { index, sessionOpen } = useSelector(learning, (snapshot) => snapshot.context);
  const entry = numberCatalog[index];

  return (
    <LessonLayout onStartSession={sessionOpen ? undefined : () => learning.trigger.openSession()}>
      <main className={sessionOpen ? 'learning-page numbers-page' : 'learning-page numbers-page browse-page'}>
        {sessionOpen ? (
          <LearningSession
            cards={numberCatalog}
            describeCard={(card) => ({
              id: card.number,
              character: card.character,
              solution: `${card.number} (${card.german})`,
              audio: <NumberAudioButton number={card.number} />,
              testId: 'number-character',
            })}
            acceptsAnswer={isNumberAnswer}
            answerLabel="Zahl"
            solutionPrefix="Die gesuchte Zahl lautet"
            onExit={() => learning.trigger.closeSession()}
          />
        ) : (
          <>
            <div className="learning-heading">
              <h1>Zahlen lernen</h1>
            </div>

            <div className="browse-layout">
              {entry ? (
                <div className="card-browser">
                  <NumberCard
                    entry={entry}
                    position={index + 1}
                    total={numberCatalog.length}
                    onPrevious={() => learning.trigger.previous()}
                    onNext={() => learning.trigger.next()}
                  />
                  <CardWheel
                    characters={numberCharacters}
                    index={index}
                    onSelect={(nextIndex) => learning.trigger.selectCard({ index: nextIndex })}
                    lang="zh-Hans"
                    label="Zahl wählen"
                  />
                </div>
              ) : (
                <section className="learning-card card-completion" aria-labelledby="numbers-completion-heading">
                  <h2 id="numbers-completion-heading" tabIndex={-1} ref={(heading) => { heading?.focus(); }}>
                    Durchgang abgeschlossen
                  </h2>
                  <Button className="button button-accent" onClick={() => learning.trigger.restart()}>
                    Neu starten
                  </Button>
                </section>
              )}
            </div>
          </>
        )}
      </main>
    </LessonLayout>
  );
}
