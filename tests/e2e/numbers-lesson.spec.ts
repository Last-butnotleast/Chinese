import { expect, test, type Locator, type Page } from '@playwright/test';
import { startLessonSetup } from './lesson-controls';

async function openNumberSession(page: Page) {
  await page.goto('/zahlen');
  await startLessonSetup(page);
}

async function submitNumber(page: Page, answer: string) {
  await page.getByRole('textbox', { name: 'Zahl', exact: true }).fill(answer);
  await page.getByRole('button', { name: 'Prüfen' }).click();
}

async function documentPosition(locator: Locator) {
  return locator.evaluate(element => {
    const { x, y } = element.getBoundingClientRect();
    return { x: Math.round(x + window.scrollX), y: Math.round(y + window.scrollY) };
  });
}

test('opens the numbers lesson and shows complete cards from 1 to 100', async ({ page }) => {
  await page.goto('/');
  const openMenu = page.getByRole('button', { name: 'Menü öffnen', exact: true });
  const menu = page.getByRole('dialog', { name: 'Lektionen', exact: true });
  const numbers = menu.getByRole('link', { name: 'Zahlen', exact: true });
  await expect(page.getByRole('heading', { name: 'Radikale lernen' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Audioquelle', exact: true })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Zahlen', exact: true })).toHaveCount(0);

  await openMenu.click();
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Radikale', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(openMenu).toBeFocused();

  await openMenu.click();
  await expect(page.locator('.lesson-drawer-backdrop')).toBeVisible();
  const viewport = page.viewportSize();
  if (!viewport) throw new Error('Missing viewport for the outside press');
  await page.mouse.click(viewport.width - 16, viewport.height / 2);
  await expect(menu).toBeHidden();
  await expect(openMenu).toBeFocused();

  await openMenu.click();
  await numbers.click();
  await expect(page).toHaveURL(/\/zahlen$/);
  await expect(menu).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Zahlen lernen' })).toBeVisible();

  await openMenu.click();
  await expect(numbers).toHaveAttribute('aria-current', 'page');
  await menu.getByRole('button', { name: 'Menü schließen', exact: true }).click();
  await expect(menu).toBeHidden();

  const character = page.getByTestId('number-character');
  await expect(character).toHaveText('一');
  await expect(page.getByText('eins', { exact: true })).toBeVisible();
  await expect(page.getByText('yī', { exact: true })).toBeVisible();
  await expect(page.getByText('Wade-Giles', { exact: true })).toBeVisible();
  await expect(page.getByText('i¹', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Zurück', exact: true })).toBeDisabled();

  const checkpoints = [
    { value: 10, character: '十', pinyin: 'shí', wadeGiles: 'shih²' },
    { value: 11, character: '十一', pinyin: 'shíyī', wadeGiles: 'shih²-i¹' },
    { value: 22, character: '二十二', pinyin: 'èrshí’èr', wadeGiles: 'erh⁴-shih²-erh⁴' },
    { value: 99, character: '九十九', pinyin: 'jiǔshíjiǔ', wadeGiles: 'chiu³-shih²-chiu³' },
    { value: 100, character: '一百', pinyin: 'yībǎi', wadeGiles: 'i¹-pai³' },
  ];
  const next = page.getByRole('button', { name: 'Weiter', exact: true });
  let position = 1;
  for (const checkpoint of checkpoints) {
    while (position < checkpoint.value) {
      await next.evaluate((button: HTMLButtonElement) => button.click());
      position++;
    }
    await expect(character).toHaveText(checkpoint.character);
    await expect(page.getByText(checkpoint.pinyin, { exact: true })).toBeVisible();
    await expect(page.getByText(checkpoint.wadeGiles, { exact: true })).toBeVisible();
    await expect(page.getByText(`Karte ${checkpoint.value} von 100`, { exact: true })).toBeVisible();
  }

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByText('einhundert', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole('button', { name: 'Durchgang beenden' }).click();
  await expect(page.getByRole('heading', { name: 'Durchgang abgeschlossen' })).toBeVisible();
  await page.getByRole('button', { name: 'Neu starten' }).click();
  await expect(character).toHaveText('一');
});

test('uses an inclusive numeric range and scores digits and number words', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await openNumberSession(page);
  await page.getByRole('radio', { name: 'Bereich', exact: true }).click();
  const from = page.getByRole('slider', { name: 'Von', exact: true });
  await expect(page.getByRole('slider', { name: 'Bis', exact: true })).toHaveValue('100');
  await from.press('End');
  await from.press('ArrowLeft');
  await from.press('ArrowLeft');
  await expect(from).toHaveValue('98');
  await page.getByRole('button', { name: 'Session starten', exact: true }).click();

  const character = page.getByTestId('number-character');
  const progress = page.getByRole('progressbar');
  await expect(character).toHaveText('九十八');
  await expect(progress).toHaveAttribute('aria-valuemax', '3');
  await expect(page.getByText('achtundneunzig', { exact: true })).toBeHidden();
  const glyphPosition = await documentPosition(character);
  const actionPosition = await documentPosition(page.getByRole('button', { name: 'Prüfen' }));
  await submitNumber(page, '  ACHTUNDNEUNZIG  ');
  await expect(page.getByText('Richtig!', { exact: true })).toBeVisible();
  await expect.poll(() => documentPosition(character)).toEqual(glyphPosition);
  await expect.poll(() => documentPosition(page.getByRole('button', { name: 'Weiter', exact: true }))).toEqual(actionPosition);
  await page.getByRole('button', { name: 'Weiter', exact: true }).click();

  await expect(character).toHaveText('九十九');
  await submitNumber(page, '97');
  await expect(page.getByText('Nicht richtig', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Weiter', exact: true }).click();

  await expect(character).toHaveText('一百');
  await submitNumber(page, '100');
  await page.getByRole('button', { name: 'Session abschließen' }).click();
  await expect(page.getByRole('heading', { name: 'Lernsession abgeschlossen' })).toBeVisible();
  const scores = page.getByRole('region', { name: 'Fortschritt', exact: true });
  await expect(scores).toContainText(/Bearbeitet\s*3 von 3/);
  await expect(scores).toContainText(/Richtig\s*2/);
  await expect(scores).toContainText(/Falsch\s*1/);
});

test('draws the configured number of unique number cards', async ({ page }) => {
  await openNumberSession(page);
  await page.getByRole('radio', { name: 'Zufall', exact: true }).click();
  const count = page.getByRole('spinbutton', { name: 'Kartenanzahl' });
  const start = page.getByRole('button', { name: 'Session starten', exact: true });
  await count.fill('101');
  await expect(start).toBeDisabled();
  await count.fill('5');
  await start.click();

  const character = page.getByTestId('number-character');
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuemax', '5');
  const shown = new Set<string>();
  for (let index = 0; index < 5; index++) {
    const glyph = await character.innerText();
    expect(glyph).toMatch(/^[一二三四五六七八九十百]+$/u);
    shown.add(glyph);
    await submitNumber(page, '0');
    await page.getByRole('button', { name: index === 4 ? 'Session abschließen' : 'Weiter', exact: true }).click();
    if (index < 4) await expect(character).not.toHaveText(glyph);
  }
  expect(shown.size).toBe(5);
  await expect(page.getByRole('heading', { name: 'Lernsession abgeschlossen' })).toBeVisible();
});

test('plays the bundled number audio on a card and in a range session', async ({ page }) => {
  await page.goto('/zahlen');
  await expect(page.getByTestId('number-character')).toHaveText('一');
  const firstClip = page.waitForResponse('**/audio/numbers/openrouter-1.mp3');
  await page.getByRole('button', { name: 'Anhören', exact: true }).click();
  expect((await firstClip).ok()).toBe(true);
  await expect.poll(() =>
    page.locator('audio[src]').evaluate((element: HTMLAudioElement) => element.currentTime),
  ).toBeGreaterThan(0);

  await startLessonSetup(page);
  await page.getByRole('radio', { name: 'Bereich', exact: true }).click();
  const from = page.getByRole('slider', { name: 'Von', exact: true });
  await from.press('End');
  await expect(from).toHaveValue('100');
  await page.getByRole('button', { name: 'Session starten', exact: true }).click();
  await expect(page.getByTestId('number-character')).toHaveText('一百');

  const hundredClip = page.waitForResponse('**/audio/numbers/openrouter-100.mp3');
  await page.getByRole('button', { name: 'Anhören', exact: true }).click();
  expect((await hundredClip).ok()).toBe(true);
  await expect.poll(() =>
    page.locator('audio[src]').evaluate((element: HTMLAudioElement) => element.currentTime),
  ).toBeGreaterThan(0);
});
