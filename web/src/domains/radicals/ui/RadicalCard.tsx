import { Button } from '@ui-sdk/react/button';
import type { Radical } from '../data/radical-queries';
import { RadicalAudioButton } from './RadicalAudioButton';

type RadicalCardProps = {
  radical: Radical;
  position: number;
  total: number;
  onPrevious: () => void;
  onNext: () => void;
};

export function RadicalCard({
  radical,
  position,
  total,
  onPrevious,
  onNext,
}: RadicalCardProps) {
  return (
    <article className="learning-card" aria-label="Lernkarte">
      <header className="card-header">
        <p className="card-position" role="status">Karte {position} von {total}</p>
      </header>

      <div className="card-body">
        <div className="card-glyph">
          <p className="radical-character" lang="zh-Hant" data-testid="radical-character">
            {radical.character}
          </p>
          <RadicalAudioButton radical={radical} />
        </div>
        <div className="card-answer">
          <h2>{radical.meaning}</h2>
          <dl className="radical-details">
            <div>
              <dt>Pinyin</dt>
              <dd lang="zh-Latn">{radical.pinyin}</dd>
            </div>
            <div>
              <dt>Wade-Giles</dt>
              <dd lang="zh-Latn">{radical.wadeGiles}</dd>
            </div>
            <div>
              <dt>Radikalindex</dt>
              <dd>{radical.radicalIndex}</dd>
            </div>
            <div>
              <dt>{radical.strokeCount === 1 ? 'Strich' : 'Striche'}</dt>
              <dd>{radical.strokeCount}</dd>
            </div>
            {radical.variants.length > 0 && (
              <div className="radical-variants">
                <dt>Schreibvarianten</dt>
                <dd lang="zh">{radical.variants.join('　')}</dd>
              </div>
            )}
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
