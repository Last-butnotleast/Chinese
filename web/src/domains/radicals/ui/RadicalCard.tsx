import { Button } from '@ui-sdk/react/button';
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@ui-sdk/react/collapsible';
import type { Radical } from '../data/radical-queries';
import { RadicalAudioButton } from './RadicalAudioButton';

type RadicalCardProps = {
  radical: Radical;
  position: number;
  total: number;
  revealed: boolean;
  onRevealChange: (revealed: boolean) => void;
  onPrevious: () => void;
  onNext: () => void;
};

export function RadicalCard({
  radical,
  position,
  total,
  revealed,
  onRevealChange,
  onPrevious,
  onNext,
}: RadicalCardProps) {
  return (
    <Collapsible
      render={<article />}
      className="learning-card"
      aria-label="Lernkarte"
      open={revealed}
      onOpenChange={onRevealChange}
    >
      <header className="card-header">
        <p className="card-position" role="status">Karte {position} von {total}</p>
        <RadicalAudioButton radical={radical} />
      </header>

      <div className={revealed ? 'card-body answer-open' : 'card-body'}>
        <p className="radical-character" lang="zh-Hant" data-testid="radical-character">
          {radical.character}
        </p>
        <CollapsiblePanel className="card-answer">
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
        </CollapsiblePanel>
      </div>

      <footer className="card-actions">
        <Button className="button button-outline" disabled={position === 1} onClick={onPrevious}>
          Zurück
        </Button>
        <CollapsibleTrigger className="button button-accent answer-button">
          {revealed ? 'Antwort verbergen' : 'Antwort zeigen'}
        </CollapsibleTrigger>
        <Button className="button button-outline" onClick={onNext}>
          {position === total ? 'Durchgang beenden' : 'Weiter'}
        </Button>
      </footer>
    </Collapsible>
  );
}
