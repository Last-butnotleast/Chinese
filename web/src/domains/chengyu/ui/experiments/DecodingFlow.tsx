import { Toggle, ToggleGroup } from '@ui-sdk/react/toggle';
import { useId, useState } from 'react';
import type { ChengyuWord } from '../../data/chengyu-catalog';
import './decoding-flow.css';

type ReadingLayer = 'pinyin' | 'wade-giles';

export function DecodingFlow({ words }: { words: readonly ChengyuWord[] }) {
  const [layers, setLayers] = useState<ReadingLayer[]>([]);
  const wordsId = useId();
  const showPinyin = layers.includes('pinyin');
  const showWadeGiles = layers.includes('wade-giles');

  return (
    <div className="decoding-flow" data-testid="chengyu-decoding-flow">
      <ToggleGroup
        aria-label="Umschriften"
        className="decoding-flow-toggles"
        multiple
        value={layers}
        onValueChange={setLayers}
      >
        <Toggle value="pinyin" className="decoding-flow-toggle" aria-controls={wordsId}>
          <span className="decoding-flow-toggle-mark" aria-hidden="true" />
          Pinyin
        </Toggle>
        <Toggle value="wade-giles" className="decoding-flow-toggle" aria-controls={wordsId}>
          <span className="decoding-flow-toggle-mark" aria-hidden="true" />
          Wade–Giles
        </Toggle>
      </ToggleGroup>

      <ol className="decoding-flow-list" id={wordsId} role="list" aria-label="Wort für Wort">
        {words.map(({ hanzi, pinyin, wadeGiles, german }, index) => (
          <li className="decoding-flow-word" key={`${hanzi}-${index}`}>
            <dl>
              <div>
                <dt>Chinesisch</dt>
                <dd className="decoding-flow-hanzi" lang="zh-Hans">{hanzi}</dd>
              </div>
              <div>
                <dt>Wörtlich</dt>
                <dd className="decoding-flow-gloss">{german}</dd>
              </div>
              {showPinyin && (
                <div>
                  <dt>Pinyin</dt>
                  <dd className="decoding-flow-reading" lang="zh-Latn-pinyin">{pinyin}</dd>
                </div>
              )}
              {showWadeGiles && (
                <div>
                  <dt>Wade–Giles</dt>
                  <dd className="decoding-flow-reading" lang="zh-Latn-wadegile">{wadeGiles}</dd>
                </div>
              )}
            </dl>
          </li>
        ))}
      </ol>
    </div>
  );
}
