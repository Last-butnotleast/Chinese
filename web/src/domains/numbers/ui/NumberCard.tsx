import { Button } from '@ui-sdk/react/button';
import type { NumberEntry } from '../data/number-catalog';
import { NumberAudioButton } from './NumberAudioButton';

type NumberCardProps = {
  entry: NumberEntry;
  position: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
};

export function NumberCard({ entry, position, total, onPrevious, onNext }: NumberCardProps) {
  return (
    <article className="learning-card" aria-label="Lernkarte">
      <header className="card-header">
        <p className="card-position" role="status">Karte {position} von {total}</p>
      </header>

      <div className="card-body">
        <div className="card-glyph">
          <p className="radical-character" lang="zh-Hans" data-testid="number-character">
            {entry.character}
          </p>
          <NumberAudioButton number={entry.number} />
        </div>
        <div className="card-answer">
          <h2>{entry.number}</h2>
          <dl className="radical-details">
            <div>
              <dt>Pinyin</dt>
              <dd lang="zh-Latn">{entry.pinyin}</dd>
            </div>
            <div>
              <dt>Wade-Giles</dt>
              <dd lang="zh-Latn">{entry.wadeGiles}</dd>
            </div>
            <div className="number-card-word">
              <dt>Deutsch</dt>
              <dd>{entry.german}</dd>
            </div>
          </dl>
        </div>
      </div>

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
