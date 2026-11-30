import { expect, test } from '@playwright/test';

test('a submitted issue and its status update reach a second browser', async ({ page, browser }) => {
  const observer = await browser.newContext();
  const secondPage = await observer.newPage();

  try {
    await Promise.all([page.goto('/'), secondPage.goto('/')]);
    await expect(secondPage.getByRole('heading', { name: 'Demo project' })).toBeVisible();

    await page.getByRole('button', { name: 'New issue' }).click();
    const form = page.getByRole('dialog', { name: 'New issue' });
    await form.getByLabel('Title').fill('Verify a live change');
    await form.getByLabel('Description').fill('The observer should see this without a reload.');
    await form.getByRole('button', { name: 'Create issue' }).click();
    await expect(form).toBeHidden();

    const issue = secondPage.getByRole('button', { name: /Verify a live change/ });
    await expect(issue).toContainText('Open');

    await page.getByRole('button', { name: /Verify a live change/ }).click();
    const details = page.getByRole('dialog', { name: 'Verify a live change' });
    await details.getByRole('button', { name: 'Close issue' }).click();
    await expect(issue).toContainText('Closed');

    await secondPage.getByRole('link', { name: /^Open/ }).click();
    await expect(secondPage).toHaveURL(/status=open/);
    await expect(issue).toHaveCount(0);
    await secondPage.getByRole('link', { name: /^Closed/ }).click();
    await expect(issue).toBeVisible();
  } finally {
    await observer.close();
  }
});

test('private projects and reminders stay private across identities and survive a refresh', async ({ page, browser }) => {
  const outsider = await browser.newContext();
  const outsidePage = await outsider.newPage();

  try {
    await Promise.all([page.goto('/'), outsidePage.goto('/')]);
    await expect(outsidePage.getByRole('link', { name: 'Demo project' })).toBeVisible();
    await page.getByRole('button', { name: 'New project' }).click();
    const projectForm = page.getByRole('dialog', { name: 'New project' });
    await projectForm.getByLabel('Project name').fill('Private verification');
    await projectForm.getByLabel('Project ID').fill('private-verification');
    await projectForm.getByRole('button', { name: 'Save project' }).click();

    await expect(page.getByRole('heading', { name: 'Private verification' })).toBeVisible();
    await page.getByRole('button', { name: 'New issue' }).click();
    const issueForm = page.getByRole('dialog', { name: 'New issue' });
    await issueForm.getByLabel('Title').fill('Owner-only issue');
    await issueForm.getByRole('button', { name: 'Create issue' }).click();
    const issue = page.getByRole('button', { name: /Owner-only issue/ });
    await issue.click();
    const details = page.getByRole('dialog', { name: 'Owner-only issue' });
    await details.getByRole('button', { name: 'Remind me in 5 seconds' }).click();
    await expect(details.getByRole('status', { name: 'Reminder status' })).toContainText('Reminder delivered.', { timeout: 12_000 });
    await expect(outsidePage.getByRole('status', { name: 'Demo reminder event' })).toHaveCount(0);

    await page.reload();
    await issue.click();
    await expect(details.getByRole('status', { name: 'Reminder status' })).toContainText('Reminder delivered.');
    await outsidePage.goto('/?project=private-verification');
    await expect(outsidePage.getByText(/Project unavailable/)).toBeVisible();
    await expect(outsidePage.getByRole('link', { name: 'Demo project' })).toBeVisible();
    await expect(outsidePage.getByRole('link', { name: 'Private verification' })).toHaveCount(0);
    await expect(outsidePage.getByRole('button', { name: /Owner-only issue/ })).toHaveCount(0);
  } finally {
    await outsider.close();
  }
});
