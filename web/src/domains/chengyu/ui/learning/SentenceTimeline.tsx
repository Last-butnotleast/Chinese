import { Button } from '@ui-sdk/react/button';
import { useId } from 'react';
import type { ChengyuWord } from '../../data/chengyu-catalog';
import './sentence-timeline.css';

type Props = {
  words: readonly ChengyuWord[];
  activeIndex: number | null;
  startIndex: number;
  pickingStart: boolean;
  onPlayWord: (index: number) => void;
  onSetStart: (index: number) => void;
};

export function SentenceTimeline({ words, activeIndex, startIndex, pickingStart, onPlayWord, onSetStart }: Props) {
  const readingsId = useId();
  const onActivateWord = pickingStart ? onSetStart : onPlayWord;

  return (
    <ol
      className="sentence-timeline"
      role="list"
      aria-label="Satz Wort für Wort"
      data-testid="chengyu-sentence-timeline"
      data-picking-start={pickingStart || undefined}
    >
      {words.map(({ hanzi, pinyin, wadeGiles, german }, index) => {
        const active = index === activeIndex;
        const start = index === startIndex;
        const wordReadings = `${readingsId}-${index}`;
        const label = pickingStart ? `Startpunkt bei ${hanzi} setzen` : `${hanzi} anhören`;

        return (
          <li
            className="sentence-timeline-word"
            key={`${hanzi}-${index}`}
            data-active={active || undefined}
            data-start={start || undefined}
          >
            <Button
              className="sentence-timeline-play"
              type="button"
              aria-label={label}
              aria-describedby={wordReadings}
              aria-current={active || undefined}
              title={start ? `${label} · Aktueller Startpunkt` : label}
              onClick={() => onActivateWord(index)}
            >
              <span className="sentence-timeline-hanzi" lang="zh-Hans">{hanzi}</span>
              <span className="sentence-timeline-readings" id={wordReadings}>
                <span lang="zh-Latn-pinyin">{pinyin}</span>
                <span lang="zh-Latn-wadegile">{wadeGiles}</span>
                <span className="sentence-timeline-gloss">{german}</span>
                {start && <span className="sentence-timeline-start-description">Startpunkt der Satzwiedergabe.</span>}
              </span>
            </Button>
          </li>
        );
      })}
    </ol>
  );
}
