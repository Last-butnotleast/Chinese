import { expect, test, type Page } from '@playwright/test';

async function selectExample(page: Page, name: string) {
  await page.getByRole('combobox', { name: 'Beispielsatz' }).click();
  await page.getByRole('option', { name, exact: true }).click();
}

test('compares the same word and sentence across all three decoding layouts', async ({ page }) => {
  await page.goto('/experimente/dekodierung');
  await expect(page.getByRole('heading', { name: 'Dekodierung vergleichen' })).toBeVisible();
  await selectExample(page, '守株待兔');

  const word = page.getByText('得', { exact: true });
  const sentence = page.getByRole('heading', { level: 2 });
  const translation = page.getByText('Wir können nicht auf den nächsten Glückstreffer warten. Wir müssen selbst neue Kunden suchen.');
  await expect(sentence).toHaveText('不能守株待兔，我们得主动找新客户。');
  await expect(translation).toBeVisible();

  const grid = page.getByRole('tabpanel', { name: 'Raster' });
  const gridWord = grid.getByRole('listitem').filter({ has: word });
  await expect(gridWord.getByText('müssen', { exact: true })).toBeVisible();
  await expect(gridWord.getByText('tei³', { exact: true })).toBeVisible();

  await page.getByRole('tab', { name: 'Lesefluss' }).click();
  const flow = page.getByRole('tabpanel', { name: 'Lesefluss' });
  const flowWord = flow.getByRole('listitem').filter({ has: word });
  const pinyin = flow.getByRole('button', { name: 'Pinyin', exact: true });
  const wade = flow.getByRole('button', { name: 'Wade–Giles', exact: true });
  await expect(flowWord.getByText('müssen', { exact: true })).toBeVisible();
  await expect(flowWord.getByText('tei³', { exact: true })).toHaveCount(0);
  await wade.click();
  await expect(wade).toHaveAttribute('aria-pressed', 'true');
  await expect(pinyin).toHaveAttribute('aria-pressed', 'false');
  await expect(flowWord.getByText('tei³', { exact: true })).toBeVisible();
  await pinyin.click();
  await expect(flowWord.getByText('děi', { exact: true })).toBeVisible();
  await expect(flowWord.getByText('tei³', { exact: true })).toBeVisible();

  await page.getByRole('tab', { name: 'Wortfokus' }).click();
  const focus = page.getByRole('tabpanel', { name: 'Wortfokus' });
  await focus.getByRole('radio', { name: '得', exact: true }).click();
  const detail = focus.getByTestId('chengyu-decoding-focus-detail');
  await expect(detail.getByText('tei³', { exact: true })).toBeVisible();
  await expect(detail.getByText('müssen', { exact: true })).toBeVisible();
  await expect(sentence).toHaveText('不能守株待兔，我们得主动找新客户。');
  await expect(translation).toBeVisible();

  const preview = page.getByRole('button', { name: 'Handybreite' });
  await preview.click();
  await expect(preview).toHaveAttribute('aria-pressed', 'true');
  expect((await page.getByRole('article', { name: 'Beispielsatz' }).boundingBox())?.width).toBeLessThan(400);
  await page.getByRole('button', { name: 'Vergleichsaufgaben' }).click();
  await expect(page.getByText(/die deutsche Glosse und die Wade–Giles-Umschrift/)).toBeVisible();
});

test('keeps long sentences in view and allows keyboard navigation on a narrow phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/experimente/dekodierung');
  await selectExample(page, '刻舟求剑');

  const main = page.getByRole('main');
  const tabs = page.getByRole('tablist', { name: 'Dekodierungsvarianten' });
  const assertReflow = async () => {
    expect(await main.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  };

  await expect(page.getByRole('heading', { level: 2 })).toHaveText('路线早就改了，还按旧地图走，不就是刻舟求剑吗？');
  await assertReflow();
  const raster = tabs.getByRole('tab', { name: 'Raster' });
  await raster.press('ArrowRight');
  const flow = tabs.getByRole('tab', { name: 'Lesefluss' });
  await expect(flow).toHaveAttribute('aria-selected', 'true');
  await assertReflow();
  await flow.press('ArrowRight');
  await expect(tabs.getByRole('tab', { name: 'Wortfokus' })).toHaveAttribute('aria-selected', 'true');
  const group = page.getByRole('radiogroup', { name: 'Wort im Beispielsatz' });
  const first = group.getByRole('radio', { name: '路线', exact: true });
  const second = group.getByRole('radio', { name: '早就', exact: true });
  await expect(first).toHaveAttribute('aria-checked', 'true');
  await first.press('ArrowRight');
  await expect(second).toBeFocused();
  await expect(second).toHaveAttribute('aria-checked', 'true');
  const detail = page.getByTestId('chengyu-decoding-focus-detail');
  await expect(detail.getByText('schon längst')).toBeVisible();
  await expect(detail.getByText('Wort 2 von 13')).toBeVisible();
  await second.press('ArrowLeft');
  await expect(first).toBeFocused();
  const target = await first.boundingBox();
  expect(target?.height).toBeGreaterThanOrEqual(44);
  expect(target?.width).toBeGreaterThanOrEqual(44);
  await assertReflow();
});
