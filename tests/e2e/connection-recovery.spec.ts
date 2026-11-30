import { expect, test } from '@playwright/test';

test('retry preserves a rejected dev credential and explicit reset replaces only that credential', async ({ page }) => {
  const projectUrl = '/?project=demo&status=closed';
  const invalidToken = 'expired-local-demo-credential';
  const otherDatabaseKey = 'spacetime:ws://127.0.0.1:9999:unrelated-db:token';
  await page.goto(projectUrl);
  await expect(page.getByRole('heading', { name: 'Demo project' })).toBeVisible();

  const tokenKey = await page.evaluate(({ invalidToken, otherDatabaseKey }) => {
    const key = Object.keys(localStorage).find(item => item.startsWith('spacetime:') && item.endsWith(':token'));
    if (!key) throw new Error('The dev connection did not save its identity.');
    localStorage.setItem(key, invalidToken);
    localStorage.setItem(otherDatabaseKey, 'other-database-credential');
    return key;
  }, { invalidToken, otherDatabaseKey });

  await page.reload();
  const failure = page.getByRole('region', { name: 'SpacetimeDB connection interrupted' });
  await expect(failure.getByRole('alert')).toContainText(/Failed to verify token: (401|403)/);
  await expect(page.getByText('Disconnected', { exact: true })).toBeVisible();
  await expect(failure.getByText('Existing private projects stay tied to your old identity.')).toBeVisible();
  await Promise.all([
    page.waitForEvent('load'),
    failure.getByRole('button', { name: 'Retry' }).click(),
  ]);
  await expect(failure.getByRole('alert')).toContainText(/Failed to verify token: (401|403)/);
  await expect(page).toHaveURL(new RegExp(`${projectUrl.replace('?', '\\?')}$`));
  expect(await page.evaluate(({ tokenKey, invalidToken }) => localStorage.getItem(tokenKey) === invalidToken, {
    tokenKey,
    invalidToken,
  })).toBe(true);

  await failure.getByRole('button', { name: 'Reset local identity' }).click();
  await expect(page.getByRole('heading', { name: 'Demo project' })).toBeVisible();
  await expect(page.getByRole('link', { name: /^Closed/ })).toHaveAttribute('aria-current', 'page');
  expect(await page.evaluate(({ tokenKey, invalidToken, otherDatabaseKey }) => {
    const token = localStorage.getItem(tokenKey);
    return Boolean(token && token !== invalidToken && localStorage.getItem(otherDatabaseKey) === 'other-database-credential');
  }, { tokenKey, invalidToken, otherDatabaseKey })).toBe(true);
});
