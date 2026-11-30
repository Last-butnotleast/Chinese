import { expect, test, type Page } from '@playwright/test';
import { radicalCatalog } from '../../spacetimedb/src/domains/radicals/domain/catalog';

async function openSessionSetup(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Lernsession starten' }).click();
  await expect(page.getByRole('heading', { name: 'Lernsession einrichten' })).toBeVisible();
}

async function submitMeaning(page: Page, meaning: string) {
  await page.getByRole('textbox', { name: 'Deutsche Bedeutung' }).fill(meaning);
  await page.getByRole('button', { name: 'Prüfen' }).click();
}

test('configures a sorted position range and counts accepted and incorrect answers', async ({ page }) => {
  await openSessionSetup(page);
  await page.getByRole('radio', { name: 'Deutsche Bedeutung', exact: true }).click();
  await page.getByRole('radio', { name: 'Bereich', exact: true }).click();
  const firstPosition = page.getByRole('slider', { name: 'Von', exact: true });
  const lastPosition = page.getByRole('slider', { name: 'Bis', exact: true });
  await expect(firstPosition).toHaveValue('1');
  await lastPosition.press('Home');
  await expect(lastPosition).toHaveValue('1');
  await lastPosition.press('ArrowRight');
  await expect(lastPosition).toHaveValue('2');
  await page.getByRole('button', { name: 'Session starten', exact: true }).click();

  const character = page.getByTestId('radical-character');
  const progress = page.getByRole('progressbar');
  await expect(character).toHaveText('冖');
  await expect(progress).toHaveAttribute('aria-valuemax', '2');
  await expect(progress).toHaveAttribute('aria-valuenow', '0');
  await expect(page.getByText('Abdeckung', { exact: true })).toBeHidden();

  await submitMeaning(page, '  BEDECKUNG  ');
  await expect(page.getByText('Abdeckung', { exact: true })).toBeVisible();
  await expect(progress).toHaveAttribute('aria-valuenow', '1');
  await page.getByRole('button', { name: 'Weiter', exact: true }).click();
  await expect(character).not.toHaveText('冖');

  await submitMeaning(page, 'keine passende Bedeutung');
  await expect(progress).toHaveAttribute('aria-valuenow', '2');
  await page.getByRole('button', { name: 'Session abschließen' }).click();
  await expect(page.getByRole('heading', { name: 'Lernsession abgeschlossen' })).toBeVisible();
  const scores = page.getByRole('region', { name: 'Fortschritt', exact: true });
  await expect(scores).toContainText(/Bearbeitet\s*2 von 2/);
  await expect(scores).toContainText(/Richtig\s*1/);
  await expect(scores).toContainText(/Falsch\s*1/);

  await page.getByRole('button', { name: 'Zurück zu den Lernkarten' }).click();
  await expect(page.getByRole('heading', { name: 'Radikale lernen' })).toBeVisible();
});

test('draws the exact number of different cards in the chosen order', async ({ page }) => {
  await openSessionSetup(page);
  await page.getByRole('radio', { name: 'Pinyin', exact: true }).click();
  await page.getByRole('radio', { name: 'Zufall', exact: true }).click();
  await expect(page.getByRole('slider')).toHaveCount(0);
  const count = page.getByRole('spinbutton', { name: 'Kartenanzahl' });
  const start = page.getByRole('button', { name: 'Session starten', exact: true });
  await count.fill('215');
  await expect(start).toBeDisabled();
  await count.fill('5');
  await start.click();

  const character = page.getByTestId('radical-character');
  await expect(character).toBeVisible();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '5');
  const pinyin = new Intl.Collator('zh-u-co-pinyin', { sensitivity: 'accent' });
  const sorted = [...radicalCatalog].sort((a, b) =>
    pinyin.compare(a.pinyin, b.pinyin) || a.radicalIndex - b.radicalIndex,
  );
  const positions: number[] = [];

  for (let index = 0; index < 5; index++) {
    const shown = await character.textContent();
    const position = sorted.findIndex((radical) => radical.character === shown);
    expect(position).toBeGreaterThanOrEqual(0);
    positions.push(position);
    await submitMeaning(page, sorted[position].meaning);
    await page.getByRole('button', { name: index === 4 ? 'Session abschließen' : 'Weiter', exact: true }).click();
    if (index < 4) await expect(character).not.toHaveText(sorted[position].character);
  }

  expect(new Set(positions).size).toBe(5);
  expect(positions).toEqual([...positions].sort((a, b) => a - b));
  await expect(page.getByRole('heading', { name: 'Lernsession abgeschlossen' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Fortschritt', exact: true })).toContainText(/Richtig\s*5/);
  await page.getByRole('button', { name: 'Neue Lernsession' }).click();
  await expect(count).toHaveValue('5');
});

test('can start the full 214-card catalog and use keyboard submission', async ({ page }) => {
  await openSessionSetup(page);
  await page.getByRole('radio', { name: 'Strichzahl', exact: true }).click();
  await page.getByRole('radio', { name: 'Alle', exact: true }).click();
  await page.getByRole('button', { name: 'Session starten', exact: true }).click();

  await expect(page.getByTestId('radical-character')).toHaveText('一');
  const progress = page.getByRole('progressbar');
  await expect(progress).toHaveAttribute('aria-valuemax', '214');
  const answer = page.getByRole('textbox', { name: 'Deutsche Bedeutung' });
  await answer.fill('Eins');
  await answer.press('Enter');
  await expect(progress).toHaveAttribute('aria-valuenow', '1');
});

test('plays the bundled Mandarin audio on a learning card and in a session', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('radical-character')).toHaveText('一');
  const browseAudio = page.waitForResponse('**/audio/radicals/openrouter-yi1.mp3');
  await page.getByRole('button', { name: 'Anhören', exact: true }).click();
  expect((await browseAudio).ok()).toBe(true);
  await expect.poll(() =>
    page.locator('audio').evaluate((element: HTMLAudioElement) => element.duration),
  ).toBeGreaterThan(0);

  await page.getByRole('button', { name: 'Lernsession starten' }).click();
  await page.getByRole('radio', { name: 'Deutsche Bedeutung', exact: true }).click();
  await page.getByRole('button', { name: 'Session starten', exact: true }).click();
  await expect(page.getByTestId('radical-character')).toHaveText('冖');
  const sessionAudio = page.waitForResponse('**/audio/radicals/openrouter-mi4.mp3');
  await page.getByRole('button', { name: 'Anhören', exact: true }).click();
  expect((await sessionAudio).ok()).toBe(true);
  await expect.poll(() =>
    page.locator('audio').evaluate((element: HTMLAudioElement) => element.duration),
  ).toBeGreaterThan(0);
});
