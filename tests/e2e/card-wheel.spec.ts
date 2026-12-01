import { expect, test, type Locator, type Page } from '@playwright/test';
import { selectBrowseOrder, startLessonSetup } from './lesson-controls';

async function scrubForward(page: Page, wheel: Locator) {
  const drag = await wheel.evaluate((viewport) => {
    const option = viewport.querySelector('[role="option"][aria-selected="true"]');
    if (!option) throw new Error('The wheel needs a selected number');

    const viewportBounds = viewport.getBoundingClientRect();
    const optionBounds = option.getBoundingClientRect();
    const horizontal = viewport.getAttribute('aria-orientation') === 'horizontal';
    return {
      x: viewportBounds.left + viewportBounds.width / 2,
      y: viewportBounds.top + viewportBounds.height / 2,
      deltaX: horizontal ? optionBounds.width * 1.15 : 0,
      deltaY: horizontal ? 0 : optionBounds.height * 1.15,
    };
  });
  await page.mouse.move(drag.x, drag.y);
  await page.mouse.down();
  await page.mouse.move(drag.x - drag.deltaX, drag.y - drag.deltaY, { steps: 8 });
  await page.mouse.up();
}

async function expectCentered(wheel: Locator) {
  await expect.poll(() => wheel.evaluate((viewport) => {
    const activeOption = viewport.querySelector('[role="option"][aria-selected="true"]');
    if (!activeOption) return Infinity;

    const viewportBounds = viewport.getBoundingClientRect();
    const optionBounds = activeOption.getBoundingClientRect();
    if (viewport.getAttribute('aria-orientation') === 'horizontal') {
      const viewportCenter = viewportBounds.left + viewportBounds.width / 2;
      const optionCenter = optionBounds.left + optionBounds.width / 2;
      return Math.abs(viewportCenter - optionCenter);
    }

    const viewportCenter = viewportBounds.top + viewportBounds.height / 2;
    const optionCenter = optionBounds.top + optionBounds.height / 2;
    return Math.abs(viewportCenter - optionCenter);
  })).toBeLessThan(3);
}

async function expectRailBesideCard(browser: Locator) {
  await expect.poll(() => browser.evaluate((layout) => {
    const card = layout.querySelector('article');
    const rail = layout.querySelector('[role="listbox"]');
    if (!card || !rail || card.contains(rail)) return false;

    const cardBounds = card.getBoundingClientRect();
    const railBounds = rail.getBoundingClientRect();
    return railBounds.left >= cardBounds.right - 1
      && railBounds.width <= cardBounds.width / 4
      && railBounds.bottom > cardBounds.top
      && railBounds.top < cardBounds.bottom;
  })).toBe(true);
}

async function expectRailDocked(wheel: Locator) {
  await expect(wheel).toBeInViewport({ ratio: 1 });
  await expect.poll(() => wheel.evaluate((rail) => {
    const gap = window.innerHeight - rail.getBoundingClientRect().bottom;
    return gap >= 4 && gap <= 32;
  })).toBe(true);
}

async function expectCardClearOfDock(browser: Locator) {
  await expect.poll(() => browser.evaluate((layout) => {
    const card = layout.querySelector('article');
    const rail = layout.querySelector('[role="listbox"]');
    if (!card || !rail) return 0;
    return rail.getBoundingClientRect().top - card.getBoundingClientRect().bottom;
  })).toBeGreaterThanOrEqual(4);
}

test('scrubs the number cards and snaps the selected number to the center', async ({ page }) => {
  await page.goto('/zahlen');
  const browser = page.locator('.card-browser');
  const card = browser.getByRole('article', { name: 'Lernkarte' });
  const wheel = browser.getByRole('listbox', { name: 'Zahl wählen', exact: true });
  const character = card.getByTestId('number-character');
  const selected = wheel.getByRole('option', { selected: true });
  await expect(character).toHaveText('一');
  await expect(wheel).toHaveAttribute('aria-orientation', 'vertical');
  await expectRailBesideCard(browser);
  await expectCentered(wheel);
  const cardFontSize = await character.evaluate((glyph) => parseFloat(getComputedStyle(glyph).fontSize));
  const railFontSize = await selected.locator('.card-wheel-glyph').evaluate((glyph) => parseFloat(getComputedStyle(glyph).fontSize));
  expect(cardFontSize).toBeGreaterThan(railFontSize);
  await expect.poll(() => wheel.evaluate((viewport) => {
    const activeOption = viewport.querySelector('[role="option"][aria-selected="true"]');
    const activeGlyph = activeOption?.querySelector('.card-wheel-glyph');
    const nextGlyph = activeOption?.nextElementSibling?.querySelector('.card-wheel-glyph');
    if (!activeGlyph || !nextGlyph) return false;

    return activeGlyph.getBoundingClientRect().height > nextGlyph.getBoundingClientRect().height
      && Number(getComputedStyle(activeGlyph).opacity) > Number(getComputedStyle(nextGlyph).opacity);
  })).toBe(true);

  await scrubForward(page, wheel);

  await expect(character).toHaveText('二');
  await expect(selected).toContainText('二');
  await expectCentered(wheel);
  await expect(page.getByRole('heading', { name: '2', exact: true })).toBeVisible();
  await expect(page.locator('audio[src]')).toHaveAttribute('src', '/audio/numbers/openrouter-2.mp3');

  await page.getByRole('button', { name: 'Weiter', exact: true }).click();
  await expect(character).toHaveText('三');
  await expectCentered(wheel);
  await page.getByRole('button', { name: 'Zurück', exact: true }).click();
  await expect(character).toHaveText('二');
  await expectCentered(wheel);
});

test('advances one card at a time even with large mouse-wheel input', async ({ page }) => {
  await page.goto('/zahlen');
  const wheel = page.getByRole('listbox', { name: 'Zahl wählen', exact: true });
  const character = page.getByTestId('number-character');
  const selected = wheel.getByRole('option', { selected: true });
  await expect(character).toHaveText('一');
  await wheel.hover();

  await page.mouse.wheel(0, -1200);
  await expect(character).toHaveText('一');
  await page.mouse.wheel(0, 1200);
  await expect(character).toHaveText('二');
  await expect(selected).toHaveText('二');
  await expectCentered(wheel);
  await expect(page.getByRole('heading', { name: '2', exact: true })).toBeVisible();
  await expect(page.locator('audio[src]')).toHaveAttribute('src', '/audio/numbers/openrouter-2.mp3');

  await page.mouse.wheel(0, -1200);
  await expect(character).toHaveText('一');
  await expectCentered(wheel);
});

test('docks the horizontal rail near the bottom at phone width', async ({ page }) => {
  await page.goto('/zahlen');
  const browser = page.locator('.card-browser');
  const card = browser.getByRole('article', { name: 'Lernkarte' });
  const wheel = browser.getByRole('listbox', { name: 'Zahl wählen', exact: true });
  const character = card.getByTestId('number-character');
  const selected = wheel.getByRole('option', { selected: true });
  await wheel.press('End');
  await wheel.press('ArrowUp');
  await expect(character).toHaveText('九十九');

  await page.setViewportSize({ width: 390, height: 780 });
  await expect(wheel).toHaveAttribute('aria-orientation', 'horizontal');
  await expect(character).toHaveText('九十九');
  await expectCentered(wheel);
  await expect.poll(() => browser.evaluate((layout) => {
    const card = layout.querySelector('article');
    const rail = layout.querySelector('[role="listbox"]');
    const glyph = card?.querySelector('[data-testid="number-character"]');
    const explanation = card?.querySelector('h2');
    if (!card || !rail || card.contains(rail) || !glyph || !explanation) return false;

    const cardBounds = card.getBoundingClientRect();
    const railBounds = rail.getBoundingClientRect();
    const cardCenter = cardBounds.left + cardBounds.width / 2;
    const railCenter = railBounds.left + railBounds.width / 2;
    return railBounds.top >= cardBounds.bottom - 1
      && Math.abs(railCenter - cardCenter) < 3
      && Math.abs(cardCenter - window.innerWidth / 2) < 3
      && explanation.getBoundingClientRect().top >= glyph.getBoundingClientRect().bottom - 1;
  })).toBe(true);
  await expect(card).toBeInViewport({ ratio: 1 });
  await expectRailDocked(wheel);
  await expectCardClearOfDock(browser);
  await expect.poll(() => card.getByText('neunundneunzig', { exact: true }).evaluate((word) => {
    const text = document.createRange();
    text.selectNodeContents(word);
    return text.getClientRects().length;
  })).toBe(1);

  await wheel.press('ArrowLeft');
  await expect(character).toHaveText('九十八');
  await expect(selected).toHaveText('九十八');
  await expectCentered(wheel);
  await expect.poll(() => wheel.evaluate((viewport) => {
    const activeOption = viewport.querySelector('[role="option"][aria-selected="true"]');
    const activeGlyph = activeOption?.querySelector('.card-wheel-glyph');
    const nextGlyph = activeOption?.nextElementSibling?.querySelector('.card-wheel-glyph');
    if (!activeGlyph || !nextGlyph) return false;

    const railBounds = viewport.getBoundingClientRect();
    return [activeGlyph, nextGlyph].every((glyph) => {
      const text = document.createRange();
      text.selectNodeContents(glyph);
      const bounds = text.getBoundingClientRect();
      return bounds.width > 0 && bounds.left >= railBounds.left - 1 && bounds.right <= railBounds.right + 1;
    });
  })).toBe(true);
  await scrubForward(page, wheel);
  await expect(character).toHaveText('九十九');
  await expectCentered(wheel);

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThanOrEqual(780);

  await page.setViewportSize({ width: 390, height: 350 });
  await expectRailDocked(wheel);
  const main = page.getByRole('main');
  const distanceScrolled = await main.evaluate(element => {
    element.scrollTop = element.scrollHeight;
    return element.scrollTop;
  });
  expect(distanceScrolled).toBeGreaterThan(0);
  await expectRailDocked(wheel);
  await expectCardClearOfDock(browser);

  await page.setViewportSize({ width: 844, height: 390 });
  await expect(wheel).toHaveAttribute('aria-orientation', 'vertical');
  await expect(character).toHaveText('九十九');
  await expectCentered(wheel);
});

test('moves the radical wheel with the keyboard and resets it when the order changes', async ({ page }) => {
  await page.goto('/');
  const browser = page.locator('.card-browser');
  const card = browser.getByRole('article', { name: 'Lernkarte' });
  const wheel = page.getByRole('listbox', { name: 'Radikal wählen', exact: true });
  const character = card.getByTestId('radical-character');
  await expect(character).toHaveText('一');
  await expectRailBesideCard(browser);

  await wheel.press('ArrowDown');
  await expect(character).toHaveText('丨');
  await expectCentered(wheel);
  await wheel.press('Home');
  await wheel.press('ArrowUp');
  await expect(character).toHaveText('一');
  await expect(page.getByRole('button', { name: 'Zurück', exact: true })).toBeDisabled();

  await wheel.press('End');
  await wheel.press('ArrowDown');
  await expect(character).toHaveText('龠');
  await expectCentered(wheel);
  await expect(page.getByRole('button', { name: 'Durchgang beenden', exact: true })).toBeVisible();

  await selectBrowseOrder(page, 'Deutsche Bedeutung');
  await expect(character).toHaveText('冖');
  await expectCentered(wheel);
  await expect(page.getByRole('heading', { name: 'Abdeckung', exact: true })).toBeVisible();

  await page.setViewportSize({ width: 320, height: 568 });
  await expect(wheel).toHaveAttribute('aria-orientation', 'horizontal');
  await expect(card).toBeInViewport({ ratio: 1 });
  await expectRailDocked(wheel);
  await expectCardClearOfDock(browser);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(568);

  await startLessonSetup(page);
  await page.getByRole('button', { name: 'Session starten', exact: true }).click();
  await expect(wheel).toHaveCount(0);
});
