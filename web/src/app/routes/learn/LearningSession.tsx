import { Button } from '@ui-sdk/react/button';
import { useSelector } from '@xstate/store-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { SessionCard, SessionProgress, type SessionCardContent } from './SessionCard';
import { SessionSetup } from './SessionSetup';
import { StudyOptions, type StudyOption } from './StudyOptions';
import { createSessionStore, sessionProgress } from './session.store';

type LearningSessionProps<Card, Order extends string> = {
  cards: readonly Card[];
  prepareCards?: (cards: readonly Card[]) => readonly Card[];
  describeCard: (card: Card) => SessionCardContent;
  acceptsAnswer: (card: Card, answer: string) => boolean;
  ordering?: {
    initial: Order;
    options: readonly StudyOption<Order>[];
    sort: (cards: readonly Card[], order: Order) => readonly Card[];
  };
  answerLabel?: string;
  solutionPrefix?: string;
  notice?: ReactNode;
  onExit: () => void;
};

export function LearningSession<Card, Order extends string>({
  cards,
  prepareCards,
  describeCard,
  acceptsAnswer,
  ordering,
  answerLabel = 'Deutsche Bedeutung',
  solutionPrefix = 'Die Bedeutung lautet',
  notice,
  onExit,
}: LearningSessionProps<Card, Order>) {
  const [session] = useState(() => createSessionStore(ordering?.initial ?? null, cards.length, acceptsAnswer));
  const { phase, configuration, deck, index, answer, results } = useSelector(session, (snapshot) => snapshot.context);
  const heading = useRef<HTMLHeadingElement>(null);
  const isSetup = phase === 'setup';
  const isFinished = phase === 'finished';
  const title = isSetup ? 'Lernsession einrichten' : isFinished ? 'Lernsession abgeschlossen' : 'Lernsession';
  const card = deck[index];
  const { order } = configuration;
  const progress = sessionProgress(results);

  useEffect(() => {
    if (isSetup || isFinished) heading.current?.focus();
  }, [isSetup, isFinished]);

  return (
    <>
      <div className="learning-heading session-heading">
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        <Button className="button button-outline" onClick={onExit}>
          Zurück zu den Lernkarten
        </Button>
      </div>
      {notice && <div className="session-notice">{notice}</div>}
      {isSetup ? (
        <SessionSetup
          scope={configuration}
          catalogSize={cards.length}
          orderControl={ordering && order !== null && (
            <StudyOptions
              label="Reihenfolge"
              options={ordering.options}
              value={order}
              onChange={(value) => session.trigger.chooseOrder({ order: value })}
            />
          )}
          onModeChange={(mode) => session.trigger.chooseMode({ mode })}
          onRangeChange={(from, to) => session.trigger.setRange({ from, to })}
          onCountChange={(count) => session.trigger.setCount({ count })}
          onStart={() => {
            const orderedCards = ordering && order !== null ? ordering.sort(cards, order) : cards;
            session.trigger.start({ cards: prepareCards ? prepareCards(orderedCards) : orderedCards });
          }}
        />
      ) : isFinished ? (
        <div className="learning-card session-summary">
          <SessionProgress total={deck.length} {...progress} />
          <Button className="button button-accent" onClick={() => session.trigger.configure()}>
            Neue Lernsession
          </Button>
        </div>
      ) : card !== undefined && (
        <div className="session-layout">
          <SessionProgress total={deck.length} {...progress} />
          <SessionCard
            card={describeCard(card)}
            answerLabel={answerLabel}
            solutionPrefix={solutionPrefix}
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
