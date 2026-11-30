import { Button } from '@ui-sdk/react/button';
import { Field, FieldLabel } from '@ui-sdk/react/field';
import { Input } from '@ui-sdk/react/input';
import { Progress, ProgressIndicator, ProgressTrack } from '@ui-sdk/react/progress';
import { useEffect, useRef } from 'react';
import { RadicalAudioButton, type Radical } from '../../../domains/radicals';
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
      <Progress value={answered} max={total} aria-label="Bearbeitete Karten" aria-valuetext={`${answered} von ${total}`}>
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

type SessionCardProps = {
  radical: Radical;
  position: number;
  total: number;
  answer: string;
  result?: SessionResult;
  onAnswerChange: (answer: string) => void;
  onSubmit: () => void;
  onNext: () => void;
};

export function SessionCard({
  radical,
  position,
  total,
  answer,
  result,
  onAnswerChange,
  onSubmit,
  onNext,
}: SessionCardProps) {
  const answerInput = useRef<HTMLInputElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (result) nextButton.current?.focus();
    else answerInput.current?.focus();
  }, [radical.radicalIndex, result]);

  return (
    <article className="learning-card session-card" aria-label="Lernkarte">
      <header className="card-header">
        <p className="card-position">Karte {position} von {total}</p>
      </header>
      <div className="session-card-prompt">
        <p className="radical-character" lang="zh-Hant" data-testid="radical-character">
          {radical.character}
        </p>
        <RadicalAudioButton radical={radical} />
      </div>

      {result ? (
        <div className="session-card-footer session-card-feedback">
          <div className="session-feedback" role="status">
            <p className={result.correct ? 'session-result-correct' : 'session-result-wrong'}>
              {result.correct ? 'Richtig!' : 'Nicht richtig'}
            </p>
            <p>Die Bedeutung lautet <strong>{radical.meaning}</strong>.</p>
          </div>
          <Button className="button button-accent" ref={nextButton} onClick={onNext}>
            {position === total ? 'Session abschließen' : 'Weiter'}
          </Button>
        </div>
      ) : (
        <form
          className="session-card-footer session-answer"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <Field className="session-field">
            <FieldLabel>Deutsche Bedeutung</FieldLabel>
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
          <Button className="button button-accent" type="submit" disabled={!answer.trim()}>Prüfen</Button>
        </form>
      )}
    </article>
  );
}
