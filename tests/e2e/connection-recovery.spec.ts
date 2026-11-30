import { expect, test } from '@playwright/test';

test('retry preserves a rejected dev credential and explicit reset replaces only that credential', async ({ page }) => {
  const invalidToken = 'expired-local-credential';
  const otherDatabaseKey = 'spacetime:ws://127.0.0.1:9999:unrelated-db:token';
  await page.goto('/');
  await expect(page.getByTestId('radical-character')).toHaveText('一');

  const tokenKey = await page.evaluate(({ invalidToken, otherDatabaseKey }) => {
    const key = Object.keys(localStorage).find(item => item.startsWith('spacetime:') && item.endsWith(':token'));
    if (!key) throw new Error('The dev connection did not save its identity.');
    localStorage.setItem(key, invalidToken);
    localStorage.setItem(otherDatabaseKey, 'other-database-credential');
    return key;
  }, { invalidToken, otherDatabaseKey });

  await page.reload();
  const failure = page.getByRole('region', { name: 'Verbindung unterbrochen' });
  await expect(failure.getByRole('alert')).toContainText(/Failed to verify token: (401|403)/);
  await expect(page.getByText('Verbindung getrennt', { exact: true })).toBeVisible();
  await Promise.all([
    page.waitForEvent('load'),
    failure.getByRole('button', { name: 'Erneut versuchen' }).click(),
  ]);
  await expect(failure.getByRole('alert')).toContainText(/Failed to verify token: (401|403)/);
  expect(await page.evaluate(({ tokenKey, invalidToken }) => localStorage.getItem(tokenKey) === invalidToken, {
    tokenKey,
    invalidToken,
  })).toBe(true);

  await failure.getByRole('button', { name: 'Lokale Identität zurücksetzen' }).click();
  await expect(page.getByTestId('radical-character')).toHaveText('一');
  expect(await page.evaluate(({ tokenKey, invalidToken, otherDatabaseKey }) => {
    const token = localStorage.getItem(tokenKey);
    return Boolean(token && token !== invalidToken && localStorage.getItem(otherDatabaseKey) === 'other-database-credential');
  }, { tokenKey, invalidToken, otherDatabaseKey })).toBe(true);
});

test('a stalled catalog offers a retry that can load the cards', async ({ page }) => {
  const subscriptionSent = Promise.withResolvers<void>();
  let stall = true;
  await page.routeWebSocket(/\/v1\/database\/[^/]+\/subscribe(?:\?|$)/, (socket) => {
    socket.connectToServer();
    if (stall) socket.onMessage(() => subscriptionSent.resolve());
  });
  await page.clock.install();
  await page.goto('/');
  await subscriptionSent.promise;
  await expect(page.getByRole('status')).toHaveText('Lernkarten werden geladen…');

  await page.clock.fastForward(10_000);
  await expect(page.getByRole('alert')).toContainText('Der Radikalkatalog antwortet nicht.');

  stall = false;
  await page.getByRole('button', { name: 'Erneut versuchen' }).click();
  await expect(page.getByTestId('radical-character')).toHaveText('一');
});
