import { Button } from '@ui-sdk/react/button';
import { Field, FieldLabel } from '@ui-sdk/react/field';
import { Input } from '@ui-sdk/react/input';
import { Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack } from '@ui-sdk/react/slider';
import type { StudyOrder } from '../../../domains/radicals';
import { sessionSize, type SessionConfiguration, type SessionMode } from './session.store';
import { StudyOptions, studyOrderOptions } from './StudyOptions';

const modes: readonly { value: SessionMode; label: string }[] = [
  { value: 'all', label: 'Alle' },
  { value: 'range', label: 'Bereich' },
  { value: 'random', label: 'Zufall' },
];

type SessionSetupProps = {
  configuration: SessionConfiguration;
  catalogSize: number;
  onOrderChange: (order: StudyOrder) => void;
  onModeChange: (mode: SessionMode) => void;
  onRangeChange: (from: number, to: number) => void;
  onCountChange: (count: number | null) => void;
  onStart: () => void;
};

export function SessionSetup({
  configuration,
  catalogSize,
  onOrderChange,
  onModeChange,
  onRangeChange,
  onCountChange,
  onStart,
}: SessionSetupProps) {
  const { order, mode, from, to, count } = configuration;
  const total = sessionSize(configuration, catalogSize);
  const bound = Math.max(1, catalogSize);

  return (
    <form
      className="learning-card session-setup"
      onSubmit={(event) => {
        event.preventDefault();
        if (total > 0) onStart();
      }}
    >
      <div className="session-setup-grid">
        <StudyOptions label="Reihenfolge" options={studyOrderOptions} value={order} onChange={onOrderChange} />
        <StudyOptions label="Umfang" options={modes} value={mode} onChange={onModeChange} />
      </div>

      {mode === 'range' && (
        <div className="session-setup-detail">
          <Slider
            aria-label="Kartenbereich"
            className="session-range"
            value={[Math.min(from, bound), Math.min(to, bound)]}
            min={1}
            max={bound}
            minStepsBetweenThumbs={0}
            disabled={catalogSize === 0}
            onValueChange={([nextFrom, nextTo]) => onRangeChange(nextFrom, nextTo)}
          >
            <div className="session-range-values" aria-hidden="true">
              <span>Von <strong>{Math.min(from, bound)}</strong></span>
              <span>Bis <strong>{Math.min(to, bound)}</strong></span>
            </div>
            <SliderControl className="session-range-control">
              <SliderTrack className="session-range-track">
                <SliderIndicator className="session-range-indicator" />
                <SliderThumb className="session-range-thumb" index={0} aria-label="Von" />
                <SliderThumb className="session-range-thumb" index={1} aria-label="Bis" />
              </SliderTrack>
            </SliderControl>
          </Slider>
        </div>
      )}

      {mode === 'random' && (
        <Field className="session-setup-detail session-field">
          <FieldLabel>Kartenanzahl</FieldLabel>
          <Input
            className="session-input session-input-count"
            type="number"
            inputMode="numeric"
            min={1}
            max={bound}
            step={1}
            required
            value={count === null ? '' : String(count)}
            onValueChange={(value) => onCountChange(value === '' ? null : Number(value))}
          />
          <p className="session-field-hint">1 bis {bound}</p>
        </Field>
      )}

      <div className="session-setup-footer">
        <span className="session-count">{total} {total === 1 ? 'Karte' : 'Karten'}</span>
        <Button className="button button-accent" type="submit" disabled={total === 0}>
          Session starten
        </Button>
      </div>
    </form>
  );
}
