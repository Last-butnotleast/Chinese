import { Button } from '@ui-sdk/react/button';
import { PronunciationButton } from '../../../shared/ui/PronunciationButton';
import type { ChengyuEntry } from '../data/chengyu-catalog';
import { sentenceAudioUrl } from '../data/sentence-audio';
import { ChengyuDecoding } from './ChengyuDecoding';

type Props = {
  example: ChengyuEntry['example'];
  id: number;
  onStudy: () => void;
};

export function ChengyuExample({ example, id, onStudy }: Props) {
  return (
    <section className="chengyu-example" aria-labelledby="chengyu-example-heading">
      <div className="chengyu-example-context">
        <h3 id="chengyu-example-heading">Im Alltag</h3>
        <p>{example.situation}</p>
      </div>
      <p className="chengyu-example-chinese" lang="zh-Hans">{example.chinese}</p>
      <div className="chengyu-example-actions">
        <PronunciationButton src={sentenceAudioUrl(id)} label="Satz anhören" />
        <Button className="button button-accent" type="button" onClick={onStudy}>Diesen Satz lernen</Button>
      </div>
      <ChengyuDecoding
        words={example.decoding}
        label="Beispielsatz Wort für Wort"
        testId="chengyu-example-decoding"
      />
      <dl className="chengyu-example-translation">
        <dt className="chengyu-reading-label">Natürliche Übersetzung</dt>
        <dd>{example.german}</dd>
      </dl>
    </section>
  );
}
