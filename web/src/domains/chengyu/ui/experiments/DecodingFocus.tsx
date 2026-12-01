import { Radio, RadioGroup } from '@ui-sdk/react/radio';
import { useId, useState } from 'react';
import type { ChengyuWord } from '../../data/chengyu-catalog';
import './decoding-focus.css';

export function DecodingFocus({ words }: { words: readonly ChengyuWord[] }) {
  const [selectedIndex, setSelectedIndex] = useState('0');
  const detailId = useId();
  const index = Number(selectedIndex);
  const word = words[index];

  if (!word) return null;

  return (
    <div className="chengyu-decoding-focus">
      <RadioGroup
        aria-controls={detailId}
        aria-label="Wort im Beispielsatz"
        className="chengyu-decoding-focus-sentence"
        loop={false}
        value={selectedIndex}
        onValueChange={(next) => {
          if (next !== null) setSelectedIndex(next);
        }}
      >
        {words.map(({ hanzi }, index) => (
          <Radio
            className="chengyu-decoding-focus-word"
            key={index}
            lang="zh-Hans"
            value={String(index)}
          >
            {hanzi}
          </Radio>
        ))}
      </RadioGroup>

      <div
        aria-atomic="true"
        aria-live="polite"
        className="chengyu-decoding-focus-detail"
        data-testid="chengyu-decoding-focus-detail"
        id={detailId}
      >
        <div className="chengyu-decoding-focus-detail-heading">
          <p className="chengyu-decoding-focus-hanzi" lang="zh-Hans">{word.hanzi}</p>
          <p className="chengyu-decoding-focus-position">Wort {index + 1} von {words.length}</p>
        </div>
        <dl>
          <div className="chengyu-decoding-focus-gloss">
            <dt>Wörtlich</dt>
            <dd>{word.german}</dd>
          </div>
          <div className="chengyu-decoding-focus-pronunciation">
            <dt>Pinyin</dt>
            <dd lang="zh-Latn-pinyin">{word.pinyin}</dd>
          </div>
          <div className="chengyu-decoding-focus-pronunciation">
            <dt>Wade–Giles</dt>
            <dd lang="zh-Latn-wadegile">{word.wadeGiles}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
