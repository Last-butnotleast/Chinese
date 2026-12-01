import { expect, test } from '@playwright/test';
import { startLessonSetup } from './lesson-controls';

test('opens the Chengyu lesson, plays the idiom and reveals its source', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menü öffnen', exact: true }).click();
  const menu = page.getByRole('dialog', { name: 'Lektionen', exact: true });
  await menu.getByRole('link', { name: 'Chengyu', exact: true }).click();
  await expect(page).toHaveURL(/\/chengyu$/);
  await expect(menu).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Chengyu lernen' })).toBeVisible();

  const character = page.getByTestId('chengyu-character');
  const wheel = page.getByRole('listbox', { name: 'Chengyu wählen', exact: true });
  await expect(character).toHaveText('马马虎虎');
  await expect(wheel).toHaveAttribute('aria-orientation', 'horizontal');
  await expect(page.getByText('Karte 1 von 10', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Etwas oberflächlich oder nachlässig erledigen.' })).toBeVisible();
  await expect(page.getByText('你写地址的时候，别马马虎虎。', { exact: true })).toBeVisible();
  const idiomWords = page.getByTestId('chengyu-idiom-decoding').getByRole('listitem');
  await expect(idiomWords).toHaveCount(4);
  await expect(idiomWords.first().locator('dd')).toHaveText(['马', 'mǎ', 'ma³', 'Pferd']);
  const example = page.getByRole('region', { name: 'Im Alltag', exact: true });
  const exampleWords = example.getByTestId('chengyu-example-decoding').getByRole('listitem');
  await expect(exampleWords.first().locator('dd')).toHaveText(['你', /^nǐ$/i, 'ni³', 'du']);
  await expect(example.getByText('Natürliche Übersetzung', { exact: true })).toBeVisible();
  await expect(example.getByText('Wenn du die Adresse aufschreibst, sei sorgfältig.', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  const clip = page.waitForResponse('**/audio/chengyu/openrouter-1.mp3');
  await page.getByRole('button', { name: 'Anhören', exact: true }).click();
  expect((await clip).ok()).toBe(true);
  await expect.poll(() =>
    page.locator('audio[src="/audio/chengyu/openrouter-1.mp3"]').evaluate((element: HTMLAudioElement) => element.currentTime),
  ).toBeGreaterThan(0);

  const source = page.getByRole('link', { name: /Nièhǎihuā/ });
  await expect(source).toBeHidden();
  await page.getByRole('button', { name: 'Textbeleg lesen', exact: true }).click();
  await expect(page.getByText(/Im Roman Nièhǎihuā beschreibt die Wendung/)).toBeVisible();
  await expect(page.getByText(/Tigerkopf.*Pferdekörper/)).toHaveCount(0);
  await expect(source).toHaveAttribute('href', /^https:\/\/dict\.revised\.moe\.edu\.tw\//);

  await wheel.press('End');
  await expect(character).toHaveText('雪中送炭');
  await expect(page.getByText('Karte 10 von 10', { exact: true })).toBeVisible();
  await expect(source).toBeHidden();
});

test('keeps the decoded example readable at a narrow phone width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/chengyu');
  const wheel = page.getByRole('listbox', { name: 'Chengyu wählen', exact: true });
  for (let index = 0; index < 3; index++) await wheel.press('ArrowRight');
  await expect(page.getByTestId('chengyu-character')).toHaveText('画蛇添足');

  const decoding = page.getByTestId('chengyu-example-decoding');
  const words = decoding.getByRole('listitem');
  const writtenWords = await words.locator('dd[lang="zh-Hans"]').allTextContents();
  expect(writtenWords.join('')).toBe('这张海报已经很清楚了，再加文字就画蛇添足了。');
  const [first, second, third] = await words.evaluateAll((items) => items.slice(0, 3).map((item) =>
    Array.from(item.querySelectorAll('dd'), (cell) => cell.getBoundingClientRect().top),
  ));
  expect(first).toEqual(second);
  expect(third[0]).toBeGreaterThan(first[3]);
  expect(await decoding.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  expect(await page.locator('main').evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
});

test('matches three choices to a situation and explains the solution', async ({ page }) => {
  await page.goto('/chengyu');
  await startLessonSetup(page);
  await page.getByRole('radio', { name: 'Bereich', exact: true }).click();
  const end = page.getByRole('slider', { name: 'Bis', exact: true });
  await end.press('Home');
  await end.press('ArrowRight');
  await expect(end).toHaveValue('2');
  await page.getByRole('button', { name: 'Session starten', exact: true }).click();

  const prompt = page.getByTestId('chengyu-situation');
  const choices = page.getByRole('radiogroup', { name: 'Welches Chengyu passt zur Situation?' });
  const options = choices.getByRole('radio');
  const check = page.getByRole('button', { name: 'Prüfen' });
  await expect(prompt).toContainText('Telefonnummern');
  await expect(options).toHaveCount(3);
  await expect(check).toBeDisabled();
  const shown = await options.allTextContents();
  expect(new Set(shown).size).toBe(3);
  await options.nth(shown.findIndex((value) => !value.includes('马马虎虎'))).click();
  await expect(options).toHaveText(shown);
  await check.click();

  const feedback = page.getByRole('status');
  await expect(feedback).toContainText('Nicht richtig');
  await expect(feedback).toContainText('马马虎虎');
  await expect(feedback).toContainText('zu wenig Sorgfalt');
  await page.getByRole('button', { name: 'Weiter', exact: true }).click();

  await expect(prompt).toContainText('Garten');
  await expect(options).toHaveCount(3);
  await choices.getByRole('radio', { name: '一举两得', exact: true }).click();
  await check.click();
  await expect(feedback).toContainText('Richtig!');
  await expect(feedback).toContainText('zwei Zwecke');
  await page.getByRole('button', { name: 'Session abschließen' }).click();
  await expect(page.getByRole('heading', { name: 'Lernsession abgeschlossen' })).toBeVisible();
  const scores = page.getByRole('region', { name: 'Fortschritt', exact: true });
  await expect(scores).toContainText(/Bearbeitet\s*2 von 2/);
  await expect(scores).toContainText(/Richtig\s*1/);
  await expect(scores).toContainText(/Falsch\s*1/);
});
