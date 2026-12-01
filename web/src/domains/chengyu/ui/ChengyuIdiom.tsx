import { PronunciationButton } from '../../../shared/ui/PronunciationButton';
import type { ChengyuEntry } from '../data/chengyu-catalog';
import { ChengyuDecoding } from './ChengyuDecoding';

export function ChengyuIdiom({ entry }: { entry: ChengyuEntry }) {
  const { character, decoding, id, meaning } = entry;
  const audio = `${import.meta.env.BASE_URL}audio/chengyu/openrouter-${id}.mp3`;

  return (
    <div className="chengyu-idiom">
      <div className="card-glyph">
        <p className="radical-character" lang="zh-Hans" data-testid="chengyu-character">
          {character}
        </p>
        <PronunciationButton key={id} src={audio} />
      </div>
      <ChengyuDecoding
        words={decoding}
        label="Redewendung Wort für Wort"
        testId="chengyu-idiom-decoding"
      />
      <div className="chengyu-meaning">
        <p className="chengyu-reading-label">Bedeutung</p>
        <h2>{meaning}</h2>
      </div>
    </div>
  );
}
