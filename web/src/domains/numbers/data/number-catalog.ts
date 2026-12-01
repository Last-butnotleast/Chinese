export type NumberEntry = {
  number: number;
  character: string;
  pinyin: string;
  wadeGiles: string;
  german: string;
};

// Library of Congress Wade–Giles crosswalk, with citation tones as in the radical catalog.
// https://www.loc.gov/catdir/pinyin/romcover.html
const mandarinDigits = [
  { character: '一', pinyin: 'yī', wadeGiles: 'i¹' },
  { character: '二', pinyin: 'èr', wadeGiles: 'erh⁴' },
  { character: '三', pinyin: 'sān', wadeGiles: 'san¹' },
  { character: '四', pinyin: 'sì', wadeGiles: 'ssu⁴' },
  { character: '五', pinyin: 'wǔ', wadeGiles: 'wu³' },
  { character: '六', pinyin: 'liù', wadeGiles: 'liu⁴' },
  { character: '七', pinyin: 'qī', wadeGiles: 'ch’i¹' },
  { character: '八', pinyin: 'bā', wadeGiles: 'pa¹' },
  { character: '九', pinyin: 'jiǔ', wadeGiles: 'chiu³' },
];

const germanSmallNumbers = [
  'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn',
  'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn',
  'achtzehn', 'neunzehn',
];

const germanTens = [
  'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig',
];

function mandarinNumber(number: number) {
  if (number < 10) return mandarinDigits[number - 1];
  if (number === 100) return { character: '一百', pinyin: 'yībǎi', wadeGiles: 'i¹-pai³' };

  const tens = Math.floor(number / 10);
  const units = number % 10;
  const tensDigit = tens > 1 ? mandarinDigits[tens - 1] : undefined;
  const unitsDigit = units > 0 ? mandarinDigits[units - 1] : undefined;

  // GB/T 16159–2012 joins numerals from 11 to 99 and uses citation tone marks.
  // The apostrophe marks the syllable boundary before the vowel in èr.
  return {
    character: (tensDigit?.character ?? '') + '十' + (unitsDigit?.character ?? ''),
    pinyin: (tensDigit?.pinyin ?? '') + 'shí' + (units === 2 ? '’' : '') + (unitsDigit?.pinyin ?? ''),
    wadeGiles: [tensDigit?.wadeGiles, 'shih²', unitsDigit?.wadeGiles].filter(Boolean).join('-'),
  };
}

function germanNumber(number: number) {
  if (number < 20) return germanSmallNumbers[number - 1];
  if (number === 100) return 'einhundert';

  const tens = germanTens[Math.floor(number / 10) - 2];
  const units = number % 10;
  if (units === 0) return tens;
  const firstWord = units === 1 ? 'ein' : germanSmallNumbers[units - 1];
  return firstWord + 'und' + tens;
}

export const numberCatalog: readonly NumberEntry[] = Array.from({ length: 100 }, (_, index) => {
  const number = index + 1;
  return { number, ...mandarinNumber(number), german: germanNumber(number) };
});

export function isNumberAnswer(card: NumberEntry, answer: string) {
  const normalized = answer.normalize('NFKC').trim().toLocaleLowerCase('de');
  if (/^\d+$/.test(normalized)) return Number(normalized) === card.number;

  return normalized.replace(/ß/g, 'ss') === card.german.replace(/ß/g, 'ss')
    || (card.number === 100 && normalized === 'hundert');
}
