import { Button } from '@ui-sdk/react/button';
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@ui-sdk/react/collapsible';
import { useLayoutEffect, useRef } from 'react';
import {
  PassiveListeningPanel,
  SentenceStudy,
  usePassiveListening,
  type ChengyuEntry,
  type SentencePlaybackRate,
} from '../../../domains/chengyu';
import './chengyu-learning.css';

type Props = {
  entry: ChengyuEntry;
  position: number;
  total: number;
  rate: SentencePlaybackRate;
  onRateChange: (rate: SentencePlaybackRate) => void;
  onMove: (offset: -1 | 1) => void;
  onOverview: () => void;
};

export function ChengyuLearning({ entry, position, total, rate, onRateChange, onMove, onOverview }: Props) {
  const { familiarIds, markFamiliar, stop } = usePassiveListening();
  const familiar = familiarIds.includes(entry.id);
  const heading = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    heading.current?.focus();
  }, [entry.id]);

  return (
    <div className="chengyu-learning">
      <header className="chengyu-learning-header learning-heading">
        <h1 ref={heading} tabIndex={-1}>Satz lernen</h1>
        <Button className="button chengyu-learning-back" type="button" onClick={onOverview}>
          <span aria-hidden="true">←</span>
          Zur Übersicht
        </Button>
      </header>

      <article className="learning-card chengyu-learning-card" aria-label="Lernübersicht">
        <header className="card-header">
          <p className="card-position" role="status">Satz {position} von {total}</p>
        </header>
        <SentenceStudy
          key={entry.id}
          entry={entry}
          rate={rate}
          onRateChange={onRateChange}
          onAudioStart={stop}
        />
        <footer className="card-actions chengyu-learning-navigation">
          <Button className="button button-outline" type="button" disabled={position === 1} onClick={() => onMove(-1)}>
            <span aria-hidden="true">←</span>
            Vorheriger Satz
          </Button>
          <Button className="button button-outline" type="button" disabled={position === total} onClick={() => onMove(1)}>
            Nächster Satz
            <span aria-hidden="true">→</span>
          </Button>
        </footer>
      </article>

      <Collapsible className="chengyu-learning-listening">
        <CollapsibleTrigger className="button chengyu-learning-listening-trigger" type="button">
          Passiv hören
          <span className="chengyu-learning-chevron" aria-hidden="true" />
        </CollapsibleTrigger>
        <CollapsiblePanel>
          <div className="chengyu-learning-familiar">
            <Button className="button button-outline" type="button" disabled={familiar} onClick={() => markFamiliar(entry.id)}>
              {familiar ? 'Als vertraut markiert' : 'Satz ist vertraut'}
            </Button>
          </div>
          <PassiveListeningPanel />
        </CollapsiblePanel>
      </Collapsible>
    </div>
  );
}
