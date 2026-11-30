import {
  createModuleTestHarness,
  TestAuth,
} from 'spacetimedb/server/test-utils';
import { describe, expect, it } from 'vitest';
import { radicalCatalog } from '../src/domains/radicals/domain/catalog';
import app, * as moduleExports from '../src/index';

describe('radical catalog', () => {
  it('covers the 214 Kangxi radicals with complete card data', () => {
    expect(radicalCatalog.map((radical) => radical.number)).toEqual(
      Array.from({ length: 214 }, (_, index) => index + 1),
    );
    const characters = new Set(radicalCatalog.map((radical) => radical.character));
    expect(characters.size).toBe(214);

    for (const radical of radicalCatalog) {
      expect(radical.radicalIndex).toBe(radical.number);
      expect(radical.pinyin.trim()).not.toBe('');
      expect(radical.wadeGiles.trim()).not.toBe('');
      expect(radical.meaning.trim()).not.toBe('');
      expect([...radical.character]).toHaveLength(1);
      expect(radical.variants).not.toContain(radical.character);
    }

    expect(radicalCatalog.map((radical) => radical.strokeCount)).toEqual(
      [6, 23, 31, 34, 23, 29, 20, 9, 11, 8, 6, 4, 4, 2, 1, 2, 1]
        .flatMap((count, index) => Array<number>(count).fill(index + 1)),
    );
  });

  it('seeds the radicals table with the full catalog on initialization', () => {
    const harness = createModuleTestHarness(app, moduleExports);
    harness.withReducerTx(TestAuth.internal(), (ctx) => moduleExports.init(ctx, {}));

    const rows = [...harness.db.radicals.iter()];
    rows.sort((a, b) => a.number - b.number);
    expect(rows).toEqual(radicalCatalog);
  });
});
