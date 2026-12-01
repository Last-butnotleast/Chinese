import { Button } from '@ui-sdk/react/button';
import { Field, FieldLabel } from '@ui-sdk/react/field';
import { Input } from '@ui-sdk/react/input';
import { Progress, ProgressIndicator, ProgressTrack } from '@ui-sdk/react/progress';
import { useEffect, useRef, type ReactNode } from 'react';
import { StudyOptions, type StudyOption } from './StudyOptions';
import type { SessionResult } from './session.store';

type SessionProgressProps = {
  total: number;
  answered: number;
  correct: number;
  wrong: number;
};

export function SessionProgress({ total, answered, correct, wrong }: SessionProgressProps) {
  return (
    <section className="session-progress" aria-label="Fortschritt">
      <Progress
        className="session-progress-meter"
        value={answered}
        max={total}
        aria-label="Bearbeitete Karten"
        aria-valuetext={`${answered} von ${total}`}
      >
        <ProgressTrack className="session-progress-track">
          <ProgressIndicator className="session-progress-indicator" />
        </ProgressTrack>
      </Progress>
      <dl className="session-scores">
        <div>
          <dt>Bearbeitet</dt>
          <dd>{answered} von {total}</dd>
        </div>
        <div>
          <dt>Richtig</dt>
          <dd>{correct}</dd>
        </div>
        <div>
          <dt>Falsch</dt>
          <dd>{wrong}</dd>
        </div>
      </dl>
    </section>
  );
}

export type SessionCardContent = {
  id: number;
  solution: ReactNode;
} & (
  | {
    mode?: 'written';
    character: string;
    audio?: ReactNode;
    testId: string;
  }
  | {
    mode: 'choice';
    situation: string;
    choices: readonly StudyOption<string>[];
    explanation: string;
  }
);

type SessionCardProps = {
  card: SessionCardContent;
  answerLabel: string;
  solutionPrefix: string;
  position: number;
  total: number;
  answer: string;
  result?: SessionResult;
  onAnswerChange: (answer: string) => void;
  onSubmit: () => void;
  onNext: () => void;
};

export function SessionCard({
  card,
  answerLabel,
  solutionPrefix,
  position,
  total,
  answer,
  result,
  onAnswerChange,
  onSubmit,
  onNext,
}: SessionCardProps) {
  const { id, solution } = card;
  const choiceCard = card.mode === 'choice';
  const situationText = useRef<HTMLParagraphElement>(null);
  const answerInput = useRef<HTMLInputElement>(null);
  const actionButton = useRef<HTMLButtonElement>(null);
  const nextLabel = position === total ? 'Session abschließen' : 'Weiter';

  useEffect(() => {
    if (result) actionButton.current?.focus();
    else (answerInput.current ?? situationText.current)?.focus();
  }, [id, result]);

  return (
    <article className="learning-card session-card" aria-label="Lernkarte">
      <header className="card-header">
        <p className="card-position">Karte {position} von {total}</p>
      </header>
      <div className={choiceCard ? 'session-card-prompt session-choice-prompt' : 'session-card-prompt'}>
        {choiceCard ? (
          <p ref={situationText} tabIndex={-1} className="session-choice-situation" data-testid="chengyu-situation">
            {card.situation}
          </p>
        ) : (
          <>
            <p className="radical-character" lang="zh-Hant" data-testid={card.testId}>
              {card.character}
            </p>
            {card.audio}
          </>
        )}
      </div>

      <form
        className="session-card-footer"
        onSubmit={(event) => {
          event.preventDefault();
          if (result) onNext();
          else onSubmit();
        }}
      >
        <div className="session-card-response">
          {result ? (
            <div className="session-feedback" role="status">
              <p className={result.correct ? 'session-result-correct' : 'session-result-wrong'}>
                {result.correct ? 'Richtig!' : 'Nicht richtig'}
              </p>
              <p>{solutionPrefix} <strong>{solution}</strong>.</p>
              {choiceCard && <p>{card.explanation}</p>}
            </div>
          ) : choiceCard ? (
            <StudyOptions
              label={answerLabel}
              options={card.choices}
              value={answer || null}
              optionLang="zh-Hans"
              onChange={onAnswerChange}
            />
          ) : (
            <Field className="session-field">
              <FieldLabel>{answerLabel}</FieldLabel>
              <Input
                ref={answerInput}
                className="session-input"
                type="text"
                autoComplete="off"
                value={answer}
                onValueChange={onAnswerChange}
                spellCheck={false}
              />
            </Field>
          )}
        </div>
        <Button
          className="button button-accent session-card-action"
          ref={actionButton}
          type="submit"
          disabled={!result && !answer.trim()}
        >
          {result ? nextLabel : 'Prüfen'}
        </Button>
      </form>
    </article>
  );
}
