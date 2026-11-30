import { expect, test } from '@playwright/test';

test('a scheduled reminder persists for its owner and emits a transient demo event', async ({ page, browser }) => {
  const observer = await browser.newContext();
  const secondPage = await observer.newPage();
  const issueTitle = 'Try a live update';

  try {
    await Promise.all([page.goto('/'), secondPage.goto('/')]);
    await expect(secondPage.getByRole('button', { name: new RegExp(issueTitle) })).toBeVisible();
    await page.getByRole('button', { name: new RegExp(issueTitle) }).click();
    const details = page.getByRole('dialog', { name: issueTitle });
    await details.getByRole('button', { name: 'Remind me in 5 seconds' }).click();

    await expect(details.getByRole('status', { name: 'Reminder confirmation' })).toContainText('Scheduled for');
    await expect(details.getByRole('status', { name: 'Reminder status' })).toContainText('Reminder scheduled.');

    const demoEvent = secondPage.getByRole('status', { name: 'Demo reminder event' });
    await expect(demoEvent).toContainText('Demo reminder delivered for issue #', { timeout: 12_000 });
    await expect(details.getByRole('status', { name: 'Reminder status' })).toContainText('Reminder delivered.');

    await secondPage.getByRole('button', { name: new RegExp(issueTitle) }).click();
    const observerDetails = secondPage.getByRole('dialog', { name: issueTitle });
    await expect(observerDetails.getByRole('button', { name: 'Remind me in 5 seconds' })).toBeEnabled();
    await expect(observerDetails.getByText('No reminder scheduled.', { exact: true })).toBeVisible();

    await page.reload();
    await page.getByRole('button', { name: new RegExp(issueTitle) }).click();
    await expect(details.getByRole('status', { name: 'Reminder status' })).toContainText('Reminder delivered.');
    await expect(page.getByRole('status', { name: 'Demo reminder event' })).toHaveCount(0);
  } finally {
    await observer.close();
  }
});
