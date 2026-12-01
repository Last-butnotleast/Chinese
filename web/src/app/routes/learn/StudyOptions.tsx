import { Radio, RadioGroup, RadioIndicator } from '@ui-sdk/react/radio';
import { useId } from 'react';
import type { StudyOrder } from '../../../domains/radicals';

export type StudyOption<Value> = { value: Value; label: string };

export const studyOrderOptions: readonly StudyOption<StudyOrder>[] = [
  { value: 'meaning', label: 'Deutsche Bedeutung' },
  { value: 'pinyin', label: 'Pinyin' },
  { value: 'strokes', label: 'Strichzahl' },
];

type StudyOptionsProps<Value extends string> = {
  label: string;
  options: readonly StudyOption<Value>[];
  value: Value | null;
  optionLang?: string;
  onChange: (value: Value) => void;
};

export function StudyOptions<Value extends string>({ label, options, value, optionLang, onChange }: StudyOptionsProps<Value>) {
  const labelId = useId();

  return (
    <div>
      <p className="study-order-label" id={labelId}>{label}</p>
      <RadioGroup<Value>
        className="study-orders"
        aria-labelledby={labelId}
        value={value}
        onValueChange={(next) => {
          if (next !== null) onChange(next);
        }}
      >
        {options.map((option) => (
          <Radio className="study-order" key={option.value} value={option.value} lang={optionLang}>
            <span className="study-order-icon" aria-hidden="true">
              <RadioIndicator className="study-order-indicator" />
            </span>
            {option.label}
          </Radio>
        ))}
      </RadioGroup>
    </div>
  );
}
