import type { Radical } from './radical-queries';

const meaningAliases: Partial<Record<number, readonly string[]>> = {
  14: ['Bedeckung'],
  80: ['nicht'],
  161: ['Morgen'],
};

function normalizeMeaning(meaning: string) {
  return meaning.normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('de');
}

export function isRadicalAnswer({ meaning, radicalIndex }: Radical, answer: string) {
  const normalizedAnswer = normalizeMeaning(answer);
  const acceptedMeanings = [meaning, ...(meaningAliases[radicalIndex] ?? [])];
  return acceptedMeanings.some((accepted) => normalizeMeaning(accepted) === normalizedAnswer);
}
