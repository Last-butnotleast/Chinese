import { expect, test } from '@playwright/test';

const keycloakUrl = process.env.VITE_KEYCLOAK_URL;
const email = process.env.KEYCLOAK_TEST_EMAIL;
const password = process.env.KEYCLOAK_TEST_PASSWORD;
const displayName = process.env.KEYCLOAK_TEST_DISPLAY_NAME;

test.describe('optional Keycloak login', () => {
  test.skip(!keycloakUrl || !email || !password || !displayName, 'Requires an isolated Keycloak test realm and account.');

  test('opens the lesson even when Keycloak does not respond', async ({ page }) => {
    await page.route(`${keycloakUrl}/**`, (route) => route.abort('failed'));
    await page.goto('/chengyu');
    await expect(page.getByRole('heading', { name: 'Chengyu lernen' })).toBeVisible();
    await expect(page.getByTestId('chengyu-character')).toHaveText('马马虎虎');
    await page.getByRole('button', { name: 'Weiter', exact: true }).click();
    await expect(page.getByTestId('chengyu-character')).toHaveText('一举两得');
    await expect(page).toHaveURL(/\/chengyu$/);
    await expect(page.getByRole('button', { name: 'Anmeldung erneut versuchen', exact: true })).toBeVisible({ timeout: 15_000 });
  });

  test('signs in by email, refreshes the session, and logs out to the same lesson', async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 390, height: 780 });
    await page.goto('/chengyu');
    await page.getByRole('button', { name: 'Einloggen', exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/realms/[^/]+/protocol/openid-connect/auth`));
    const emailField = page.getByRole('textbox', { name: /^(email|e-mail)$/i });
    await expect(emailField).toBeVisible();
    await expect(page.getByRole('link', { name: /register|registrieren|forgot password|passwort vergessen/i })).toHaveCount(0);
    await emailField.fill(email!);
    await page.locator('input[type="password"]').fill(password!);

    const refreshed = page.waitForResponse((response) =>
      response.url().endsWith('/protocol/openid-connect/token') && response.ok() &&
      new URLSearchParams(response.request().postData() ?? '').get('grant_type') === 'refresh_token',
    );
    await page.getByRole('button', { name: /^(sign in|anmelden)$/i }).click();
    await expect(page).toHaveURL(/\/chengyu$/);
    const account = page.getByRole('button', { name: `Konto von ${displayName!}`, exact: true });
    await expect(account).toBeVisible();
    await refreshed;
    await expect(account).toBeVisible();

    await page.reload();
    await expect(account).toBeVisible();
    await account.click();
    await page.getByRole('menuitem', { name: 'Abmelden', exact: true }).click();
    await expect(page).toHaveURL(/\/chengyu$/);
    await expect(page.getByRole('button', { name: 'Einloggen', exact: true })).toBeVisible();
    await expect(page.getByTestId('chengyu-character')).toHaveText('马马虎虎');
  });
});
