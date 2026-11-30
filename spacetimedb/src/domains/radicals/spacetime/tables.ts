import { t, table } from 'spacetimedb/server';

export const radicals = table(
  { name: 'radicals', public: true },
  {
    number: t.u16().primaryKey(),
    pinyin: t.string(),
    wadeGiles: t.string(),
    character: t.string(),
    variants: t.array(t.string()),
    meaning: t.string(),
    radicalIndex: t.u16(),
    strokeCount: t.u8(),
  },
);
