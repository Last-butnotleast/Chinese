import { expect, test } from '@playwright/test';

test('raw and quoted project slugs keep their spelling across direct links', async ({ page }) => {
  await page.goto('/');

  for (const projectId of ['1234', '1e3', 'true', 'null']) {
    await test.step(`Open direct links to ${projectId}`, async () => {
      const name = `Project ${projectId}`;
      await page.getByRole('button', { name: 'New project' }).click();
      const form = page.getByRole('dialog', { name: 'New project' });
      await form.getByLabel('Project name').fill(name);
      await form.getByLabel('Project ID').fill(projectId);
      await form.getByRole('button', { name: 'Save project' }).click();
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();

      await page.goto(`/?project=${projectId}&status=closed`);
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: /^Closed/ })).toHaveAttribute('aria-current', 'page');

      const quotedProjectId = encodeURIComponent(JSON.stringify(projectId));
      await page.goto(`/?project=${quotedProjectId}&status=open`);
      await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
      await expect(page.getByRole('link', { name: /^Open/ })).toHaveAttribute('aria-current', 'page');
    });
  }
});
