import { expect, test } from '@playwright/test';
import { radicalCatalog } from '../../spacetimedb/src/domains/radicals/domain/catalog';

const german = new Intl.Collator('de', { sensitivity: 'base' });
const pinyin = new Intl.Collator('zh-u-co-pinyin', { sensitivity: 'accent' });

const orders = [
  {
    label: 'Deutsche Bedeutung',
    compare: (a: (typeof radicalCatalog)[number], b: (typeof radicalCatalog)[number]) =>
      german.compare(a.meaning, b.meaning) || a.radicalIndex - b.radicalIndex,
  },
  {
    label: 'Pinyin',
    compare: (a: (typeof radicalCatalog)[number], b: (typeof radicalCatalog)[number]) =>
      pinyin.compare(a.pinyin, b.pinyin) || a.radicalIndex - b.radicalIndex,
  },
  {
    label: 'Strichzahl',
    compare: (a: (typeof radicalCatalog)[number], b: (typeof radicalCatalog)[number]) =>
      a.strokeCount - b.strokeCount || a.radicalIndex - b.radicalIndex,
  },
];

test('shows complete cards while browsing and navigating between sorts', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Radikale lernen' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Strichzahl' })).toBeChecked();
  const card = page.getByRole('article', { name: 'Lernkarte' });
  const character = card.getByTestId('radical-character');
  await expect(character).toHaveText('一');
  await expect(page.getByRole('button', { name: 'Zurück', exact: true })).toBeDisabled();
  await expect(card.getByText('Wade-Giles', { exact: true })).toBeVisible();
  await expect(card.getByText(radicalCatalog[0].pinyin, { exact: true })).toBeVisible();
  await expect(card.getByText(radicalCatalog[0].wadeGiles, { exact: true })).toBeVisible();
  await expect(card.getByRole('heading', { name: radicalCatalog[0].meaning, exact: true })).toBeVisible();
  await expect(card.getByRole('button', { name: /^Antwort (zeigen|verbergen)$/ })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  await page.getByRole('button', { name: 'Weiter', exact: true }).click();
  await expect(character).toHaveText('丨');
  await expect(card.getByRole('heading', { name: radicalCatalog[1].meaning, exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Zurück', exact: true }).click();
  await expect(character).toHaveText('一');
  await expect(card.getByRole('heading', { name: radicalCatalog[0].meaning, exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Weiter', exact: true }).click();
  const studyOrders = page.getByRole('radiogroup', { name: 'Reihenfolge' });
  await studyOrders.getByRole('radio', { name: 'Strichzahl' }).press('ArrowDown');
  const germanOrder = studyOrders.getByRole('radio', { name: 'Deutsche Bedeutung' });
  await expect(germanOrder).toBeChecked();
  await expect(germanOrder).toBeFocused();
  await expect(page.getByRole('button', { name: 'Zurück', exact: true })).toBeDisabled();
  await expect(card.getByRole('heading', { name: 'Abdeckung', exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('radio', { name: 'Strichzahl' })).toBeChecked();
  await expect(character).toHaveText('一');
  await expect(card.getByRole('heading', { name: radicalCatalog[0].meaning, exact: true })).toBeVisible();
});

for (const order of orders) {
  test(`goes through all radicals once in order: ${order.label}`, async ({ page }) => {
    await page.goto('/');
    await page.getByRole('radio', { name: order.label, exact: true }).click();
    const character = page.getByTestId('radical-character');
    const next = page.getByRole('button', { name: 'Weiter', exact: true });
    const expected = [...radicalCatalog].sort(order.compare);
    expect(expected).toHaveLength(214);

    for (const [index, radical] of expected.entries()) {
      await expect(character).toHaveText(radical.character);
      if (index < expected.length - 1) {
        await next.evaluate((button: HTMLButtonElement) => button.click());
      }
    }

    await page.getByRole('button', { name: 'Durchgang beenden' }).click();
    await expect(page.getByRole('heading', { name: 'Durchgang abgeschlossen' })).toBeVisible();
    await page.getByRole('button', { name: 'Neu starten' }).click();
    await expect(page.getByRole('radio', { name: order.label, exact: true })).toBeChecked();
    await expect(character).toHaveText(expected[0].character);
  });
}
