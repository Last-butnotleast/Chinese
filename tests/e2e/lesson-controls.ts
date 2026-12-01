import { expect, type Page } from '@playwright/test';

export function browseOrder(page: Page) {
  return page.getByRole('combobox', { name: 'Reihenfolge', exact: true });
}

export async function selectBrowseOrder(page: Page, name: string) {
  const order = browseOrder(page);
  await order.click();
  await page.getByRole('option', { name, exact: true }).click();
  await expect(order).toHaveText(name);
}

export async function startLessonSetup(page: Page) {
  const menu = page.getByRole('dialog', { name: 'Lektionen', exact: true });
  const start = { name: 'Lernsession starten', exact: true } as const;
  await expect(page.getByRole('button', start)).toHaveCount(0);
  await page.getByRole('button', { name: 'Menü öffnen', exact: true }).click();
  await menu.getByRole('button', start).click();
  await expect(menu).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Lernsession einrichten' })).toBeVisible();
}
