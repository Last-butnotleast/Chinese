import { Button } from '@ui-sdk/react/button';
import { useSelector } from '@xstate/store-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sortRadicals, type Radical, type StudyOrder } from '../../../domains/radicals';
import { SessionCard, SessionProgress } from './SessionCard';
import { SessionSetup } from './SessionSetup';
import { createSessionStore, sessionProgress } from './session.store';

type LearningSessionProps = {
  initialOrder: StudyOrder;
  radicals: readonly Radical[];
  notice?: ReactNode;
  onExit: () => void;
};

export function LearningSession({ initialOrder, radicals, notice, onExit }: LearningSessionProps) {
  const [session] = useState(() => createSessionStore(initialOrder, radicals.length));
  const { phase, configuration, deck, index, answer, results } = useSelector(session, (snapshot) => snapshot.context);
  const heading = useRef<HTMLHeadingElement>(null);
  const isSetup = phase === 'setup';
  const isFinished = phase === 'finished';
  const title = isSetup ? 'Lernsession einrichten' : isFinished ? 'Lernsession abgeschlossen' : 'Lernsession';
  const radical = deck[index];
  const progress = sessionProgress(results);

  useEffect(() => {
    if (isSetup || isFinished) heading.current?.focus();
  }, [isSetup, isFinished]);

  return (
    <>
      <div className="learning-heading">
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        <Button className="button button-outline" onClick={onExit}>
          Zurück zu den Lernkarten
        </Button>
      </div>
      {notice && <div className="session-notice">{notice}</div>}
      {isSetup ? (
        <SessionSetup
          configuration={configuration}
          catalogSize={radicals.length}
          onOrderChange={(order) => session.trigger.chooseOrder({ order })}
          onModeChange={(mode) => session.trigger.chooseMode({ mode })}
          onRangeChange={(from, to) => session.trigger.setRange({ from, to })}
          onCountChange={(count) => session.trigger.setCount({ count })}
          onStart={() => session.trigger.start({ radicals: sortRadicals(radicals, configuration.order) })}
        />
      ) : isFinished ? (
        <div className="learning-card session-summary">
          <SessionProgress total={deck.length} {...progress} />
          <Button className="button button-accent" onClick={() => session.trigger.configure()}>
            Neue Lernsession
          </Button>
        </div>
      ) : radical && (
        <div className="learning-layout">
          <SessionProgress total={deck.length} {...progress} />
          <SessionCard
            radical={radical}
            position={index + 1}
            total={deck.length}
            answer={answer}
            result={results[index]}
            onAnswerChange={(nextAnswer) => session.trigger.setAnswer({ answer: nextAnswer })}
            onSubmit={() => session.trigger.submitAnswer()}
            onNext={() => session.trigger.next()}
          />
        </div>
      )}
    </>
  );
}
