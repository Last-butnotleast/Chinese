import { chengyuCatalog, type ChengyuEntry } from '../../../domains/chengyu';
import { LearningSession } from '../learn/LearningSession';
import type { SessionCardContent } from '../learn/SessionCard';
import type { StudyOption } from '../learn/StudyOptions';

type Question = {
  idiom: ChengyuEntry;
  choices: readonly StudyOption<string>[];
};

const questions: readonly Question[] = chengyuCatalog.map((idiom) => ({ idiom, choices: [] }));

function shuffle<T>(values: readonly T[]) {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

function prepareQuestions(cards: readonly Question[]): Question[] {
  return cards.map(({ idiom }) => {
    const distractors = shuffle(chengyuCatalog.filter((other) => other.id !== idiom.id)).slice(0, 2);
    const choices = shuffle([idiom, ...distractors]).map(({ id, character }) => ({
      value: String(id),
      label: character,
    }));
    return { idiom, choices };
  });
}

function describeQuestion({ idiom, choices }: Question): SessionCardContent {
  return {
    mode: 'choice',
    id: idiom.id,
    situation: idiom.practice.situation,
    choices,
    solution: (
      <>
        <span lang="zh-Hans">{idiom.character}</span> ({idiom.meaning.replace(/\.$/, '')})
      </>
    ),
    explanation: idiom.practice.explanation,
  };
}

export function ChengyuSession({ onExit }: { onExit: () => void }) {
  return (
    <LearningSession
      cards={questions}
      prepareCards={prepareQuestions}
      describeCard={describeQuestion}
      acceptsAnswer={({ idiom }, answer) => answer === String(idiom.id)}
      answerLabel="Welches Chengyu passt zur Situation?"
      solutionPrefix="Die passende Redewendung ist"
      onExit={onExit}
    />
  );
}
