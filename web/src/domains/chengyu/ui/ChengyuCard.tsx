import { Button } from '@ui-sdk/react/button';
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@ui-sdk/react/collapsible';
import type { ChengyuEntry } from '../data/chengyu-catalog';
import { ChengyuExample } from './ChengyuExample';
import { ChengyuIdiom } from './ChengyuIdiom';

type Props = {
  entry: ChengyuEntry;
  position: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
  onStudy: () => void;
};

export function ChengyuCard({ entry, position, total, onPrevious, onNext, onStudy }: Props) {
  const { example, history, id } = entry;

  return (
    <article className="learning-card" aria-label="Lernkarte">
      <header className="card-header">
        <p className="card-position" role="status">Karte {position} von {total}</p>
      </header>

      <ChengyuIdiom entry={entry} />
      <ChengyuExample key={`example-${id}`} example={example} id={id} onStudy={onStudy} />

      <Collapsible key={id} className="chengyu-history">
        <CollapsibleTrigger className="button button-outline" type="button">
          {history.kind} lesen
        </CollapsibleTrigger>
        <CollapsiblePanel className="chengyu-history-panel">
          <p>{history.text}</p>
          <a href={history.sourceUrl} target="_blank" rel="noopener noreferrer">{history.sourceTitle}</a>
        </CollapsiblePanel>
      </Collapsible>

      <footer className="card-actions">
        <Button className="button button-outline" disabled={position === 1} onClick={onPrevious}>
          Zurück
        </Button>
        <Button className="button button-outline" onClick={onNext}>
          {position === total ? 'Durchgang beenden' : 'Weiter'}
        </Button>
      </footer>
    </article>
  );
}
