import type { ChengyuWord } from '../data/chengyu-catalog';

type Props = {
  words: readonly ChengyuWord[];
  label: string;
  testId: string;
};

export function ChengyuDecoding({ words, label, testId }: Props) {
  return (
    <div className="chengyu-decoding">
      <ol aria-label={label} className="chengyu-decoding-list" data-testid={testId} role="list">
        {words.map(({ hanzi, pinyin, wadeGiles, german }, index) => (
          <li className="chengyu-decoding-word" key={`${hanzi}-${index}`}>
            <dl>
              <div className="chengyu-decoding-hanzi">
                <dt>Chinesisch</dt>
                <dd lang="zh-Hans">{hanzi}</dd>
              </div>
              <div>
                <dt>Pinyin</dt>
                <dd lang="zh-Latn-pinyin">{pinyin}</dd>
              </div>
              <div>
                <dt>Wade-Giles</dt>
                <dd lang="zh-Latn-wadegile">{wadeGiles}</dd>
              </div>
              <div className="chengyu-decoding-gloss">
                <dt>Wörtlich</dt>
                <dd>{german}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ol>
    </div>
  );
}
